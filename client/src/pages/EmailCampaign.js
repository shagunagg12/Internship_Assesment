import React, { useEffect, useState } from 'react';
import {
  Box, Paper, TextField, Checkbox, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Alert, Button, Typography, Grid, Card, CardContent
} from '@mui/material';
import { Send as SendIcon, CheckCircle as CheckIcon } from '@mui/icons-material';
import { leadsAPI, emailAPI } from '../services/api';
import Layout from '../components/Layout';

const EmailCampaign = () => {
  const [leads, setLeads] = useState([]);
  const [selected, setSelected] = useState([]);
  const [subject, setSubject] = useState('');
  const [htmlContent, setHtmlContent] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    loadLeads();
  }, []);

  const loadLeads = async () => {
    try {
      const { data } = await leadsAPI.getAll();
      setLeads(data);
    } catch (error) {
      console.error('Error loading leads:', error);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelected(leads.map(l => l._id));
    } else {
      setSelected([]);
    }
  };

  const handleSelect = (id) => {
    if (selected.includes(id)) {
      setSelected(selected.filter(s => s !== id));
    } else {
      setSelected([...selected, id]);
    }
  };

  const handleSend = async () => {
    if (selected.length === 0) {
      alert('Please select at least one lead');
      return;
    }
    if (!subject || !htmlContent) {
      alert('Please fill in subject and content');
      return;
    }
    if (selected.length > 100) {
      alert('Maximum 100 emails per batch');
      return;
    }

    setSending(true);
    try {
      const { data } = await emailAPI.sendBulk({
        leadIds: selected,
        subject,
        htmlContent
      });
      setResult(data);
      setSelected([]);
      setSubject('');
      setHtmlContent('');
    } catch (error) {
      alert('Failed to send emails: ' + error.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Layout>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e3c72', mb: 1 }}>
          Email Campaign
        </Typography>
        <Typography variant="body2" sx={{ color: '#666' }}>
          Send bulk emails to your leads and track engagement
        </Typography>
      </Box>

      {result && (
        <Alert
          severity={result.failed === 0 ? 'success' : 'warning'}
          sx={{ mb: 3, borderRadius: 2 }}
          icon={<CheckIcon />}
        >
          <Typography variant="body2" fontWeight={600}>
            Campaign Results: {result.success} sent successfully, {result.failed} failed out of {result.total} total
          </Typography>
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3, borderRadius: 3, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e3c72', mb: 3 }}>
              Compose Email
            </Typography>
            <TextField
              fullWidth
              label="Subject Line"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': { borderRadius: 2 }
              }}
              placeholder="Enter email subject..."
            />
            <TextField
              fullWidth
              label="Email Content (HTML)"
              multiline
              rows={12}
              value={htmlContent}
              onChange={(e) => setHtmlContent(e.target.value)}
              placeholder="<h1>Hello {{name}}</h1><p>Your content here...</p>"
              sx={{
                '& .MuiOutlinedInput-root': { borderRadius: 2 }
              }}
            />
            <Box sx={{ mt: 3, display: 'flex', gap: 2, alignItems: 'center' }}>
              <Button
                variant="contained"
                startIcon={<SendIcon />}
                onClick={handleSend}
                disabled={sending || selected.length === 0}
                sx={{
                  borderRadius: 2,
                  px: 4,
                  py: 1.2,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  fontWeight: 600,
                  textTransform: 'none',
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                    boxShadow: '0 6px 16px rgba(102, 126, 234, 0.5)',
                  },
                  '&:disabled': {
                    background: '#ccc'
                  }
                }}
              >
                {sending ? 'Sending...' : `Send to ${selected.length} leads`}
              </Button>
              <Typography variant="body2" color="text.secondary">
                {selected.length} lead{selected.length !== 1 ? 's' : ''} selected
              </Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 16px rgba(0,0,0,0.08)', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ color: 'white', fontWeight: 600, mb: 2 }}>
                Email Tips
              </Typography>
              <Box sx={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.875rem' }}>
                <Typography variant="body2" sx={{ mb: 1.5 }}>
                  • Use {'{{name}}'} to personalize emails
                </Typography>
                <Typography variant="body2" sx={{ mb: 1.5 }}>
                  • Keep subject lines under 50 characters
                </Typography>
                <Typography variant="body2" sx={{ mb: 1.5 }}>
                  • Maximum 100 emails per batch
                </Typography>
                <Typography variant="body2">
                  • Track opens, clicks, and bounces
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ borderRadius: 3, boxShadow: '0 4px 16px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
        <Box sx={{ p: 3, bgcolor: '#f8f9fa', borderBottom: '1px solid #e0e0e0' }}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e3c72' }}>
            Select Recipients
          </Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8f9fa' }}>
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={selected.length === leads.length && leads.length > 0}
                    onChange={handleSelectAll}
                    sx={{ color: '#667eea' }}
                  />
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#1e3c72' }}>Name</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#1e3c72' }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#1e3c72' }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600, color: '#1e3c72' }}>Email Stats</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leads.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6, color: '#999' }}>
                    No leads available
                  </TableCell>
                </TableRow>
              ) : (
                leads.map((lead) => (
                  <TableRow
                    key={lead._id}
                    sx={{
                      '&:hover': { bgcolor: '#f8f9fa' },
                      transition: 'background-color 0.2s'
                    }}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selected.includes(lead._id)}
                        onChange={() => handleSelect(lead._id)}
                        sx={{ color: '#667eea' }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{lead.name}</TableCell>
                    <TableCell>{lead.email}</TableCell>
                    <TableCell sx={{ textTransform: 'capitalize' }}>{lead.status}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Typography variant="caption" sx={{ bgcolor: '#e3f2fd', px: 1, py: 0.5, borderRadius: 1 }}>
                          Sent: {lead.emailStatus?.sentCount || 0}
                        </Typography>
                        {lead.emailStatus?.opened && (
                          <Typography variant="caption" sx={{ bgcolor: '#e8f5e9', px: 1, py: 0.5, borderRadius: 1 }}>
                            Opened
                          </Typography>
                        )}
                        {lead.emailStatus?.bounced && (
                          <Typography variant="caption" sx={{ bgcolor: '#ffebee', px: 1, py: 0.5, borderRadius: 1 }}>
                            Bounced
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Layout>
  );
};

export default EmailCampaign;
