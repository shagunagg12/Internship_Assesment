import React, { useEffect, useState } from 'react';
import { Grid, Paper, Typography, Box, Card, CardContent, Avatar } from '@mui/material';
import {
  People as PeopleIcon,
  FiberNew as NewIcon,
  Phone as PhoneIcon,
  CheckCircle as CheckIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material';
import { leadsAPI } from '../services/api';
import Layout from '../components/Layout';

const StatCard = ({ title, value, icon, gradient, trend }) => (
  <Card
    sx={{
      height: '100%',
      borderRadius: 3,
      background: gradient,
      boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
      transition: 'all 0.3s ease',
      '&:hover': {
        transform: 'translateY(-8px)',
        boxShadow: '0 12px 32px rgba(0,0,0,0.18)',
      }
    }}
  >
    <CardContent sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Avatar
          sx={{
            bgcolor: 'rgba(255,255,255,0.3)',
            width: 56,
            height: 56,
            backdropFilter: 'blur(10px)'
          }}
        >
          {icon}
        </Avatar>
        {trend && (
          <Box sx={{ display: 'flex', alignItems: 'center', color: 'rgba(255,255,255,0.9)' }}>
            <TrendingUpIcon sx={{ fontSize: 16, mr: 0.5 }} />
            <Typography variant="caption" fontWeight={600}>{trend}</Typography>
          </Box>
        )}
      </Box>
      <Typography variant="h3" sx={{ color: 'white', fontWeight: 700, mb: 0.5 }}>
        {value}
      </Typography>
      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}>
        {title}
      </Typography>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const [stats, setStats] = useState({ total: 0, new: 0, contacted: 0, closed: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const { data } = await leadsAPI.getAll();
      setStats({
        total: data.length,
        new: data.filter(l => l.status === 'new').length,
        contacted: data.filter(l => l.status === 'contacted').length,
        closed: data.filter(l => l.status === 'closed').length
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statsCards = [
    {
      title: 'Total Leads',
      value: stats.total,
      icon: <PeopleIcon sx={{ fontSize: 28, color: 'white' }} />,
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      trend: '+12%'
    },
    {
      title: 'New Leads',
      value: stats.new,
      icon: <NewIcon sx={{ fontSize: 28, color: 'white' }} />,
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      trend: '+8%'
    },
    {
      title: 'Contacted',
      value: stats.contacted,
      icon: <PhoneIcon sx={{ fontSize: 28, color: 'white' }} />,
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      trend: '+15%'
    },
    {
      title: 'Closed Deals',
      value: stats.closed,
      icon: <CheckIcon sx={{ fontSize: 28, color: 'white' }} />,
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      trend: '+23%'
    }
  ];

  return (
    <Layout>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#1e3c72', mb: 1 }}>
          Dashboard Overview
        </Typography>
        <Typography variant="body1" sx={{ color: '#666' }}>
          Welcome back! Here's what's happening with your leads today.
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statsCards.map((card, index) => (
          <Grid item xs={12} sm={6} lg={3} key={index}>
            <StatCard {...card} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Paper
            sx={{
              p: 3,
              borderRadius: 3,
              boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
              background: 'white'
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#1e3c72' }}>
              Recent Activity
            </Typography>
            <Box sx={{ textAlign: 'center', py: 6, color: '#999' }}>
              <Typography variant="body2">Activity feed coming soon...</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Paper
            sx={{
              p: 3,
              borderRadius: 3,
              boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
              background: 'white'
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#1e3c72' }}>
              Quick Stats
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary">Conversion Rate</Typography>
                <Typography variant="body1" fontWeight={600} color="success.main">
                  {stats.total > 0 ? ((stats.closed / stats.total) * 100).toFixed(1) : 0}%
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary">Active Leads</Typography>
                <Typography variant="body1" fontWeight={600}>
                  {stats.total - stats.closed}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary">Response Rate</Typography>
                <Typography variant="body1" fontWeight={600} color="primary">
                  {stats.total > 0 ? ((stats.contacted / stats.total) * 100).toFixed(1) : 0}%
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Layout>
  );
};

export default Dashboard;
