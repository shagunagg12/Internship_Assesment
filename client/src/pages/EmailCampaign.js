import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, AppBar, Toolbar, Typography, Button, Box, Paper, TextField,
  Checkbox, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Alert
} from '@mui/material';
import { leadsAPI, emailAPI } from '../services/api';

const EmailCampaign = () => {
  const navigate = useNavigate();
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
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>Email Campaign</Typography>
          <Button color="inherit" onClick={() => navigate('/')}>Dashboard</Button>
          <Button color="inherit" onClick={() => navigate('/leads')}>Leads</Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="xl" sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>Send Bulk Email</Typography>
        
        {result && (
          <Alert severity={result.failed === 0 ? 'success' : 'warning'} sx={{ mb: 3 }}>
            Sent: {result.success} | Failed: {result.failed} | Total: {result.total}
          </Alert>
        )}

        <Paper sx={{ p: 3, mb: 3 }}>
          <TextField
            fullWidth
            label="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Email Content (HTML)"
            multiline
            rows={8}
            value={htmlContent}
            onChange={(e) => setHtmlContent(e.target.value)}
            placeholder="<h1>Hello {{name}}</h1><p>Your content here...</p>"
          />
          <Box sx={{ mt: 2 }}>
            <Button
              variant="contained"
              onClick={handleSend}
              disabled={sending || selected.length === 0}
            >
              {sending ? 'Sending...' : `Send to ${selected.length} leads`}
            </Button>
          </Box>
        </Paper>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={selected.length === leads.length && leads.length > 0}
                    onChange={handleSelectAll}
                  />
                </TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Email Stats</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leads.map((lead) => (
                <TableRow key={lead._id}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selected.includes(lead._id)}
                      onChange={() => handleSelect(lead._id)}
                    />
                  </TableCell>
                  <TableCell>{lead.name}</TableCell>
                  <TableCell>{lead.email}</TableCell>
                  <TableCell>{lead.status}</TableCell>
                  <TableCell>
                    Sent: {lead.emailStatus?.sentCount || 0} |
                    {lead.emailStatus?.opened && ' Opened'} |
                    {lead.emailStatus?.bounced && ' Bounced'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Container>
    </>
  );
};

export default EmailCampaign;
