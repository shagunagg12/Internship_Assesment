const express = require('express');
const router = express.Router();
const axios = require('axios');
const Lead = require('../models/Lead');
const { protect } = require('../middleware/auth');

// Twilio WhatsApp Integration
const sendWhatsAppTwilio = async (to, message) => {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_NUMBER;

  const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
  
  const response = await axios.post(url, 
    new URLSearchParams({
      From: from,
      To: `whatsapp:${to}`,
      Body: message
    }),
    {
      auth: {
        username: accountSid,
        password: authToken
      }
    }
  );

  return response.data;
};

// Meta WhatsApp Business API Integration
const sendWhatsAppMeta = async (to, message) => {
  const token = process.env.META_WHATSAPP_TOKEN;
  const phoneNumberId = process.env.META_WHATSAPP_PHONE_ID;

  const url = `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`;
  
  const response = await axios.post(url, {
    messaging_product: 'whatsapp',
    to: to.replace(/\D/g, ''), // Remove non-digits
    type: 'text',
    text: { body: message }
  }, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });

  return response.data;
};

// Send WhatsApp message
router.post('/send', protect, async (req, res) => {
  try {
    const { leadId, message, provider = 'twilio' } = req.body;

    const lead = await Lead.findById(leadId);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    const phoneNumber = lead.whatsappNumber || lead.phone;
    if (!phoneNumber) {
      return res.status(400).json({ message: 'No WhatsApp number available' });
    }

    let result;
    
    if (provider === 'meta') {
      result = await sendWhatsAppMeta(phoneNumber, message);
    } else {
      result = await sendWhatsAppTwilio(phoneNumber, message);
    }

    // Update lead WhatsApp status
    await Lead.findByIdAndUpdate(leadId, {
      'whatsappStatus.lastSent': new Date(),
      $inc: { 'whatsappStatus.sentCount': 1 }
    });

    res.json({
      message: 'WhatsApp message sent successfully',
      result
    });
  } catch (error) {
    console.error('WhatsApp send error:', error.response?.data || error.message);
    res.status(500).json({ 
      message: 'Failed to send WhatsApp message',
      error: error.response?.data || error.message 
    });
  }
});

// Webhook for incoming WhatsApp messages (Twilio)
router.post('/webhook/twilio', express.urlencoded({ extended: false }), async (req, res) => {
  try {
    const { From, Body, MessageSid } = req.body;
    
    console.log('Received WhatsApp message:', { From, Body, MessageSid });

    // Find lead by phone number
    const phoneNumber = From.replace('whatsapp:', '');
    const lead = await Lead.findOne({
      $or: [
        { whatsappNumber: phoneNumber },
        { phone: phoneNumber }
      ]
    });

    if (lead) {
      // Update lead status or add note
      lead.notes = `${lead.notes || ''}\n[WhatsApp ${new Date().toISOString()}]: ${Body}`;
      await lead.save();
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).send('Error');
  }
});

// Webhook for incoming WhatsApp messages (Meta)
router.get('/webhook/meta', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.META_VERIFY_TOKEN) {
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

router.post('/webhook/meta', express.json(), async (req, res) => {
  try {
    const { entry } = req.body;

    if (entry && entry[0].changes) {
      const change = entry[0].changes[0];
      const message = change.value.messages?.[0];

      if (message) {
        const from = message.from;
        const text = message.text?.body;

        console.log('Received WhatsApp message:', { from, text });

        // Find and update lead
        const lead = await Lead.findOne({
          $or: [
            { whatsappNumber: { $regex: from } },
            { phone: { $regex: from } }
          ]
        });

        if (lead) {
          lead.notes = `${lead.notes || ''}\n[WhatsApp ${new Date().toISOString()}]: ${text}`;
          await lead.save();
        }
      }
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).send('Error');
  }
});

module.exports = router;
