'use client'

import React, { useState, useEffect } from 'react'
import { Table, Card, Tag, Space, Typography, Spin } from 'antd'
import { UserOutlined, ClockCircleOutlined } from '@ant-design/icons'
import { useQuery } from '@apollo/client'
import { gql } from '@apollo/client'

const { Title } = Typography

const GET_ALL_SHIFTS = gql`
  query GetAllShifts {
    allShifts {
      id
      userId
      status
      clockIn
      clockOut
      duration
      notes
      user {
        id
        name
        email
      }
      location {
        id
        name
        address
      }
    }
  }
`

interface User {
  id: string
  name: string
  email: string
}

interface Location {
  id: string
  name: string
  address: string
}

interface Shift {
  id: string
  userId: string
  status: string
  clockIn: string
  clockOut?: string
  duration?: number
  notes?: string
  user: User
  location: Location
}

export default function StaffList() {
  const { data, loading, error } = useQuery(GET_ALL_SHIFTS)
  const [shifts, setShifts] = useState<Shift[]>([])

  useEffect(() => {
    if (data?.allShifts) {
      setShifts(data.allShifts)
    }
  }, [data])

  const columns = [
    {
      title: 'Staff Member',
      dataIndex: ['user', 'name'],
      key: 'staffName',
      render: (name: string, record: Shift) => (
        <Space>
          <UserOutlined />
          <div>
            <div>{name || 'Unknown'}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>
              {record.user.email}
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: 'Location',
      dataIndex: ['location', 'name'],
      key: 'location',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'ACTIVE' ? 'green' : 'blue'}>
          {status}
        </Tag>
      ),
    },
    {
      title: 'Clock In',
      dataIndex: 'clockIn',
      key: 'clockIn',
      render: (clockIn: string) => (
        <Space>
          <ClockCircleOutlined />
          {new Date(clockIn).toLocaleString()}
        </Space>
      ),
    },
    {
      title: 'Clock Out',
      dataIndex: 'clockOut',
      key: 'clockOut',
      render: (clockOut: string) =>
        clockOut ? new Date(clockOut).toLocaleString() : 'Still active',
    },
    {
      title: 'Duration',
      dataIndex: 'duration',
      key: 'duration',
      render: (duration: number) =>
        duration ? `${Math.floor(duration / 60)}h ${duration % 60}m` : '-',
    },
  ]

  if (loading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <Spin size="large" />
          <div style={{ marginTop: '1rem' }}>Loading staff data...</div>
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: '2rem', color: 'red' }}>
          Error loading staff data: {error.message}
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <Title level={3}>Staff Shifts</Title>
      <Table
        columns={columns}
        dataSource={shifts}
        rowKey="id"
        pagination={{ pageSize: 10 }}
        scroll={{ x: 800 }}
      />
    </Card>
  )
}