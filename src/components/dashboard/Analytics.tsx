'use client'

import { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Typography, Spin } from 'antd'
import { UserOutlined, ClockCircleOutlined, BarChartOutlined, EnvironmentOutlined } from '@ant-design/icons'
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend,
  LineElement,
  PointElement
} from 'chart.js'
import { Bar } from 'react-chartjs-2'

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
)

const { Title: AntTitle } = Typography

interface Analytics {
  totalStaff: number
  activeShifts: number
  totalHoursToday: number
  averageShiftDuration: number
  locationStats: Array<{
    location: string
    activeStaff: number
    totalHours: number
  }>
  weeklyData: Array<{
    day: string
    totalHours: number
    staffCount: number
  }>
}

export default function Analytics() {
  const [analytics, setAnalytics] = useState<Analytics>({
    totalStaff: 0,
    activeShifts: 0,
    totalHoursToday: 0,
    averageShiftDuration: 0,
    locationStats: [],
    weeklyData: []
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setIsLoading(true)
        
        // Mock data for demonstration (replace with GraphQL queries)
        const mockData = {
          totalStaff: 24,
          activeShifts: 8,
          totalHoursToday: 64.5,
          averageShiftDuration: 8.1,
          locationStats: [
            { location: 'Emergency Ward', activeStaff: 3, totalHours: 24.5 },
            { location: 'ICU', activeStaff: 2, totalHours: 16.0 },
            { location: 'General Ward', activeStaff: 3, totalHours: 24.0 }
          ],
          weeklyData: [
            { day: 'Monday', totalHours: 72, staffCount: 9 },
            { day: 'Tuesday', totalHours: 68, staffCount: 8 },
            { day: 'Wednesday', totalHours: 75, staffCount: 9 },
            { day: 'Thursday', totalHours: 70, staffCount: 8 },
            { day: 'Friday', totalHours: 64, staffCount: 8 },
            { day: 'Saturday', totalHours: 56, staffCount: 7 },
            { day: 'Sunday', totalHours: 48, staffCount: 6 }
          ]
        }

        setAnalytics(mockData)
      } catch (error) {
        console.error('Error fetching analytics:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchAnalytics()
  }, [])

  const chartData = {
    labels: analytics.weeklyData.map(data => data.day),
    datasets: [
      {
        label: 'Total Hours',
        data: analytics.weeklyData.map(data => data.totalHours),
        backgroundColor: 'rgba(24, 144, 255, 0.6)',
        borderColor: 'rgba(24, 144, 255, 1)',
        borderWidth: 2
      },
      {
        label: 'Staff Count',
        data: analytics.weeklyData.map(data => data.staffCount),
        backgroundColor: 'rgba(82, 196, 26, 0.6)',
        borderColor: 'rgba(82, 196, 26, 1)',
        borderWidth: 2
      }
    ]
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Weekly Workforce Analytics'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  }

  if (isLoading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>
            <Typography.Text type="secondary">Loading analytics...</Typography.Text>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <div style={{ padding: '24px' }}>
      <AntTitle level={2} style={{ marginBottom: '24px' }}>
        <BarChartOutlined style={{ marginRight: '8px' }} />
        Analytics Dashboard
      </AntTitle>
      
      {/* Key Metrics */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="Total Staff"
              value={analytics.totalStaff}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="Active Shifts"
              value={analytics.activeShifts}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="Hours Today"
              value={analytics.totalHoursToday}
              suffix="h"
              prefix={<BarChartOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="Avg Duration"
              value={analytics.averageShiftDuration}
              suffix="h"
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Charts */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} lg={16}>
          <Card title="Weekly Trends">
            <Bar data={chartData} options={chartOptions} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card 
            title={
              <span>
                <EnvironmentOutlined style={{ marginRight: '8px' }} />
                Location Overview
              </span>
            }
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {analytics.locationStats.map((location, index) => (
                <Card key={index} size="small" style={{ backgroundColor: '#fafafa' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <Typography.Text strong>{location.location}</Typography.Text>
                      <br />
                      <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                        {location.activeStaff} active staff
                      </Typography.Text>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <Typography.Text strong style={{ fontSize: '16px' }}>
                        {location.totalHours}h
                      </Typography.Text>
                      <br />
                      <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                        Total hours
                      </Typography.Text>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}
