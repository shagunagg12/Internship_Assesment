const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  whatsappNumber: {
    type: String
  },
  status: {
    type: String,
    enum: ['new', 'contacted', 'qualified', 'negotiation', 'closed', 'lost'],
    default: 'new'
  },
  source: {
    type: String,
    enum: ['website', 'referral', 'social_media', 'walk_in', 'other'],
    default: 'website'
  },
  interestedIn: {
    type: String,
    enum: ['buy', 'rent', 'sell'],
    required: true
  },
  propertyType: {
    type: String,
    enum: ['apartment', 'villa', 'land', 'commercial', 'other']
  },
  budget: {
    min: { type: Number },
    max: { type: Number }
  },
  location: {
    type: String
  },
  notes: {
    type: String
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  emailStatus: {
    lastSent: { type: Date },
    sentCount: { type: Number, default: 0 },
    opened: { type: Boolean, default: false },
    bounced: { type: Boolean, default: false },
    clicked: { type: Boolean, default: false }
  },
  whatsappStatus: {
    lastSent: { type: Date },
    sentCount: { type: Number, default: 0 },
    delivered: { type: Boolean, default: false },
    read: { type: Boolean, default: false }
  }
}, {
  timestamps: true
});

leadSchema.index({ status: 1, 'budget.min': 1, 'budget.max': 1 });

module.exports = mongoose.model('Lead', leadSchema);
