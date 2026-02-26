import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, AppBar, Toolbar, Typography, Button, Box, Paper, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, MenuItem, Chip, Select, FormControl, InputLabel
} from '@mui/material';
import { Edit, Delete, WhatsApp } from '@mui/icons-material';
import { leadsAPI, whatsappAPI } from '../services/api';

const Leads = () => {
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [open, setOpen] = useState(false);
  const [filters, setFilters] = useState({ status: '', interestedIn: '' });
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', whatsappNumber: '', status: 'new',
    interestedIn: 'buy', propertyType: 'apartment', budget: { min: '', max: '' },
    location: '', notes: ''
  });
  const [editId, setEditId] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    loadLeads();
  }, [filters]);

  const loadLeads = async () => {
    try {
      const { data } = await leadsAPI.getAll(filters);
      setLeads(data);
    } catch (error) {
      console.error('Error loading leads:', error);
    }
  };

  const handleSubmit = async () => {
    try {
      if (editId) {
        await leadsAPI.update(editId, formData);
      } else {
        await leadsAPI.create(formData);
      }
      setOpen(false);
      resetForm();
      loadLeads();
    } catch (error) {
      console.error('Error saving lead:', error);
    }
  };

  const handleEdit = (lead) => {
    setFormData(lead);
    setEditId(lead._id);
    setOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this lead?')) {
      try {
        await leadsAPI.delete(id);
        loadLeads();
      } catch (error) {
        console.error('Error deleting lead:', error);
      }
    }
  };

  const handleWhatsApp = async (lead) => {
    const message = prompt('Enter WhatsApp message:');
    if (message) {
      try {
        await whatsappAPI.send({ leadId: lead._id, message });
        alert('WhatsApp message sent!');
      } catch (error) {
        alert('Failed to send WhatsApp message');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '', email: '', phone: '', whatsappNumber: '', status: 'new',
      interestedIn: 'buy', propertyType: 'apartment', budget: { min: '', max: '' },
      location: '', notes: ''
    });
    setEditId(null);
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>Lead Management</Typography>
          <Button color="inherit" onClick={() => navigate('/')}>Dashboard</Button>
          <Button color="inherit" onClick={() => navigate('/email-campaign')}>Email</Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="xl" sx={{ mt: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4">Leads</Typography>
          <Button variant="contained" onClick={() => { resetForm(); setOpen(true); }}>
            Add Lead
          </Button>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Status</InputLabel>
            <Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <MenuItem value="">All</MenuItem>
              <MenuItem value="new">New</MenuItem>
              <MenuItem value="contacted">Contacted</MenuItem>
              <MenuItem value="qualified">Qualified</MenuItem>
              <MenuItem value="closed">Closed</MenuItem>
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Interested In</InputLabel>
            <Select value={filters.interestedIn} onChange={(e) => setFilters({ ...filters, interestedIn: e.target.value })}>
              <MenuItem value="">All</MenuItem>
              <MenuItem value="buy">Buy</MenuItem>
              <MenuItem value="rent">Rent</MenuItem>
              <MenuItem value="sell">Sell</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Interested In</TableCell>
                <TableCell>Budget</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leads.map((lead) => (
                <TableRow key={lead._id}>
                  <TableCell>{lead.name}</TableCell>
                  <TableCell>{lead.email}</TableCell>
                  <TableCell>{lead.phone}</TableCell>
                  <TableCell><Chip label={lead.status} size="small" /></TableCell>
                  <TableCell>{lead.interestedIn}</TableCell>
                  <TableCell>${lead.budget?.min} - ${lead.budget?.max}</TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleEdit(lead)} size="small"><Edit /></IconButton>
                    <IconButton onClick={() => handleWhatsApp(lead)} size="small"><WhatsApp /></IconButton>
                    {user.role === 'admin' && (
                      <IconButton onClick={() => handleDelete(lead._id)} size="small"><Delete /></IconButton>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Container>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editId ? 'Edit Lead' : 'Add Lead'}</DialogTitle>
        <DialogContent>
          <TextField fullWidth margin="normal" label="Name" value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
          <TextField fullWidth margin="normal" label="Email" value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
          <TextField fullWidth margin="normal" label="Phone" value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
          <TextField fullWidth margin="normal" label="WhatsApp Number" value={formData.whatsappNumber}
            onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })} />
          <TextField fullWidth margin="normal" select label="Status" value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
            <MenuItem value="new">New</MenuItem>
            <MenuItem value="contacted">Contacted</MenuItem>
            <MenuItem value="qualified">Qualified</MenuItem>
            <MenuItem value="negotiation">Negotiation</MenuItem>
            <MenuItem value="closed">Closed</MenuItem>
            <MenuItem value="lost">Lost</MenuItem>
          </TextField>
          <TextField fullWidth margin="normal" select label="Interested In" value={formData.interestedIn}
            onChange={(e) => setFormData({ ...formData, interestedIn: e.target.value })}>
            <MenuItem value="buy">Buy</MenuItem>
            <MenuItem value="rent">Rent</MenuItem>
            <MenuItem value="sell">Sell</MenuItem>
          </TextField>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField fullWidth margin="normal" label="Min Budget" type="number" value={formData.budget.min}
              onChange={(e) => setFormData({ ...formData, budget: { ...formData.budget, min: e.target.value } })} />
            <TextField fullWidth margin="normal" label="Max Budget" type="number" value={formData.budget.max}
              onChange={(e) => setFormData({ ...formData, budget: { ...formData.budget, max: e.target.value } })} />
          </Box>
          <TextField fullWidth margin="normal" label="Location" value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
          <TextField fullWidth margin="normal" label="Notes" multiline rows={3} value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Leads;
