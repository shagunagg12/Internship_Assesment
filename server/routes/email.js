const express = require('express');
const router = express.Router();
const sgMail = require('@sendgrid/mail');
const Lead = require('../models/Lead');
const EmailLog = require('../models/EmailLog');
const { protect } = require('../middleware/auth');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// Send bulk emails
router.post('/send-bulk', protect, async (req, res) => {
  try {
    const { leadIds, subject, htmlContent, textContent } = req.body;

    if (!leadIds || leadIds.length === 0) {
      return res.status(400).json({ message: 'No leads selected' });
    }

    if (leadIds.length > 100) {
      return res.status(400).json({ message: 'Maximum 100 emails per batch' });
    }

    const leads = await Lead.find({ _id: { $in: leadIds } });
    const results = { success: [], failed: [] };

    // Send emails in batches
    for (const lead of leads) {
      try {
        const msg = {
          to: lead.email,
          from: {
            email: process.env.SENDGRID_FROM_EMAIL,
            name: process.env.SENDGRID_FROM_NAME
          },
          subject: subject,
          text: textContent || `Hi ${lead.name}`,
          html: htmlContent || `<p>Hi ${lead.name}</p>`,
          trackingSettings: {
            clickTracking: { enable: true },
            openTracking: { enable: true }
          }
        };

        const response = await sgMail.send(msg);
        
        // Update lead email status
        await Lead.findByIdAndUpdate(lead._id, {
          'emailStatus.lastSent': new Date(),
          $inc: { 'emailStatus.sentCount': 1 }
        });

        // Log email
        await EmailLog.create({
          lead: lead._id,
          to: lead.email,
          subject: subject,
          status: 'sent',
          sendgridMessageId: response[0].headers['x-message-id'],
          sentBy: req.user._id
        });

        results.success.push({ leadId: lead._id, email: lead.email });
      } catch (error) {
        results.failed.push({ 
          leadId: lead._id, 
          email: lead.email, 
          error: error.message 
        });

        // Log failed email
        await EmailLog.create({
          lead: lead._id,
          to: lead.email,
          subject: subject,
          status: 'failed',
          error: error.message,
          sentBy: req.user._id
        });
      }
    }

    res.json({
      message: 'Bulk email process completed',
      total: leads.length,
      success: results.success.length,
      failed: results.failed.length,
      results
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get email status for a lead
router.get('/status/:leadId', protect, async (req, res) => {
  try {
    const logs = await EmailLog.find({ lead: req.params.leadId })
      .sort({ createdAt: -1 })
      .populate('sentBy', 'name email');

    const lead = await Lead.findById(req.params.leadId);

    res.json({
      emailStatus: lead?.emailStatus,
      logs
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Webhook for SendGrid events
router.post('/webhook', express.json(), async (req, res) => {
  try {
    const events = req.body;

    for (const event of events) {
      const { sg_message_id, event: eventType, email } = event;

      const emailLog = await EmailLog.findOne({ sendgridMessageId: sg_message_id });
      
      if (emailLog) {
        emailLog.status = eventType;
        await emailLog.save();

        // Update lead email status
        const updateData = {};
        if (eventType === 'open') updateData['emailStatus.opened'] = true;
        if (eventType === 'bounce') updateData['emailStatus.bounced'] = true;
        if (eventType === 'click') updateData['emailStatus.clicked'] = true;

        if (Object.keys(updateData).length > 0) {
          await Lead.findByIdAndUpdate(emailLog.lead, updateData);
        }
      }
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).send('Error processing webhook');
  }
});

module.exports = router;
