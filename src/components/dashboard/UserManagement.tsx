'use client'

import { useState, useEffect } from 'react'
import { 
  Card, 
  Table, 
  Button, 
  Modal, 
  Form, 
  Input, 
  Select, 
  Tag, 
  Space, 
  Popconfirm, 
  message,
  Typography,
  Avatar,
  Drawer,
  Descriptions,
  Timeline,
  Statistic,
  Row,
  Col
} from 'antd'
import { 
  UserOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  PlusOutlined,
  CrownOutlined,
  TeamOutlined,
  HistoryOutlined,
  SettingOutlined
} from '@ant-design/icons'
import { useQuery, useMutation } from '@apollo/client'
import { GET_ALL_USERS, UPDATE_USER_ROLE, DELETE_USER, CREATE_USER } from '@/lib/graphql/queries'

const { Title, Text } = Typography
const { Option } = Select

interface User {
  id: string
  email: string
  name: string
  role: 'MANAGER' | 'CARE_WORKER' | 'ADMIN'
  createdAt: string
  updatedAt: string
  shifts?: Array<{
    id: string
    status: string
    clockIn: string
    clockOut?: string
    location: { name: string }
  }>
  isActive: boolean
  lastLogin?: string
  totalHoursWorked?: number
  shiftsThisMonth?: number
}

export default function UserManagement() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [form] = Form.useForm()

  const { data, loading, refetch } = useQuery(GET_ALL_USERS)
  
  const [updateUserRole] = useMutation(UPDATE_USER_ROLE, {
    onCompleted: () => {
      message.success('User role updated successfully!')
      refetch()
    },
    onError: (error) => {
      message.error(`Failed to update user role: ${error.message}`)
    }
  })

  const [deleteUser] = useMutation(DELETE_USER, {
    onCompleted: () => {
      message.success('User deleted successfully!')
      refetch()
    },
    onError: (error) => {
      message.error(`Failed to delete user: ${error.message}`)
    }
  })

  const [createUser] = useMutation(CREATE_USER, {
    onCompleted: () => {
      message.success('User created successfully!')
      setIsModalOpen(false)
      form.resetFields()
      refetch()
    },
    onError: (error) => {
      message.error(`Failed to create user: ${error.message}`)
    }
  })

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await updateUserRole({
        variables: { userId, role: newRole }
      })
    } catch (error) {
      console.error('Role update error:', error)
    }
  }

  const handleDeleteUser = async (userId: string) => {
    try {
      await deleteUser({
        variables: { userId }
      })
    } catch (error) {
      console.error('Delete user error:', error)
    }
  }

  const handleCreateUser = async (values: any) => {
    try {
      await createUser({
        variables: {
          input: {
            email: values.email,
            name: values.name,
            role: values.role,
            password: values.password
          }
        }
      })
    } catch (error) {
      console.error('Create user error:', error)
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'red'
      case 'MANAGER': return 'blue'
      case 'CARE_WORKER': return 'green'
      default: return 'default'
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN': return <CrownOutlined />
      case 'MANAGER': return <TeamOutlined />
      case 'CARE_WORKER': return <UserOutlined />
      default: return <UserOutlined />
    }
  }

  const columns = [
    {
      title: 'User',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: User) => (
        <Space>
          <Avatar 
            src={`https://api.dicebear.com/7.x/initials/svg?seed=${name}`}
            icon={<UserOutlined />}
          />
          <div>
            <div style={{ fontWeight: 500 }}>{name}</div>
            <div style={{ color: '#8c8c8c', fontSize: '12px' }}>{record.email}</div>
          </div>
        </Space>
      ),
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role: string, record: User) => (
        <Select
          value={role}
          style={{ width: 140 }}
          onChange={(newRole) => handleRoleChange(record.id, newRole)}
          size="small"
        >
          <Option value="ADMIN">
            <Space>
              <CrownOutlined />
              Admin
            </Space>
          </Option>
          <Option value="MANAGER">
            <Space>
              <TeamOutlined />
              Manager
            </Space>
          </Option>
          <Option value="CARE_WORKER">
            <Space>
              <UserOutlined />
              Care Worker
            </Space>
          </Option>
        </Select>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'Active' : 'Inactive'}
        </Tag>
      ),
    },
    {
      title: 'Last Login',
      dataIndex: 'lastLogin',
      key: 'lastLogin',
      render: (lastLogin: string) => (
        lastLogin ? new Date(lastLogin).toLocaleDateString() : 'Never'
      ),
    },
    {
      title: 'Hours This Month',
      dataIndex: 'totalHoursWorked',
      key: 'totalHoursWorked',
      render: (hours: number) => `${hours || 0}h`,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: User) => (
        <Space>
          <Button
            type="text"
            icon={<HistoryOutlined />}
            onClick={() => {
              setSelectedUser(record)
              setIsDrawerOpen(true)
            }}
          >
            Details
          </Button>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingUser(record)
              form.setFieldsValue(record)
              setIsModalOpen(true)
            }}
          />
          <Popconfirm
            title="Are you sure you want to delete this user?"
            onConfirm={() => handleDeleteUser(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Card>
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Title level={4} style={{ margin: 0, display: 'flex', alignItems: 'center' }}>
            <SettingOutlined style={{ marginRight: '8px' }} />
            User Management
          </Title>
          <Text type="secondary">Manage user roles and permissions</Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingUser(null)
            form.resetFields()
            setIsModalOpen(true)
          }}
        >
          Add User
        </Button>
      </div>

      <Table
        dataSource={data?.users || []}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} users`,
        }}
      />

      {/* Create/Edit User Modal */}
      <Modal
        title={editingUser ? 'Edit User' : 'Create New User'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateUser}
        >
          <Form.Item
            name="name"
            label="Full Name"
            rules={[{ required: true, message: 'Please enter the user name' }]}
          >
            <Input placeholder="Enter full name" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter the email' },
              { type: 'email', message: 'Please enter a valid email' }
            ]}
          >
            <Input placeholder="Enter email address" />
          </Form.Item>

          <Form.Item
            name="role"
            label="Role"
            rules={[{ required: true, message: 'Please select a role' }]}
          >
            <Select placeholder="Select user role">
              <Option value="ADMIN">
                <Space>
                  <CrownOutlined />
                  Admin
                </Space>
              </Option>
              <Option value="MANAGER">
                <Space>
                  <TeamOutlined />
                  Manager
                </Space>
              </Option>
              <Option value="CARE_WORKER">
                <Space>
                  <UserOutlined />
                  Care Worker
                </Space>
              </Option>
            </Select>
          </Form.Item>

          {!editingUser && (
            <Form.Item
              name="password"
              label="Temporary Password"
              rules={[
                { required: true, message: 'Please enter a temporary password' },
                { min: 8, message: 'Password must be at least 8 characters' }
              ]}
            >
              <Input.Password placeholder="Enter temporary password" />
            </Form.Item>
          )}

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit">
                {editingUser ? 'Update' : 'Create'} User
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* User Details Drawer */}
      <Drawer
        title="User Details"
        placement="right"
        size="large"
        onClose={() => setIsDrawerOpen(false)}
        open={isDrawerOpen}
      >
        {selectedUser && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <Avatar 
                size={80}
                src={`https://api.dicebear.com/7.x/initials/svg?seed=${selectedUser.name}`}
                icon={<UserOutlined />}
              />
              <Title level={4} style={{ marginTop: '16px', marginBottom: '4px' }}>
                {selectedUser.name}
              </Title>
              <Tag 
                color={getRoleColor(selectedUser.role)} 
                icon={getRoleIcon(selectedUser.role)}
              >
                {selectedUser.role.replace('_', ' ')}
              </Tag>
            </div>

            <Row gutter={16} style={{ marginBottom: '24px' }}>
              <Col span={8}>
                <Statistic
                  title="Total Hours"
                  value={selectedUser.totalHoursWorked || 0}
                  suffix="h"
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="Shifts This Month"
                  value={selectedUser.shiftsThisMonth || 0}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="Active Shifts"
                  value={selectedUser.shifts?.filter(s => s.status === 'ACTIVE').length || 0}
                />
              </Col>
            </Row>

            <Descriptions title="User Information" bordered column={1}>
              <Descriptions.Item label="Email">{selectedUser.email}</Descriptions.Item>
              <Descriptions.Item label="Role">{selectedUser.role}</Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={selectedUser.isActive ? 'green' : 'red'}>
                  {selectedUser.isActive ? 'Active' : 'Inactive'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Created">
                {new Date(selectedUser.createdAt).toLocaleDateString()}
              </Descriptions.Item>
              <Descriptions.Item label="Last Updated">
                {new Date(selectedUser.updatedAt).toLocaleDateString()}
              </Descriptions.Item>
            </Descriptions>

            <Title level={5} style={{ marginTop: '24px', marginBottom: '16px' }}>
              Recent Activity
            </Title>
            <Timeline
              items={selectedUser.shifts?.slice(0, 5).map(shift => ({
                children: (
                  <div>
                    <div style={{ fontWeight: 500 }}>
                      {shift.status === 'ACTIVE' ? 'Currently working' : 'Completed shift'}
                    </div>
                    <div style={{ color: '#8c8c8c' }}>
                      {shift.location.name} • {new Date(shift.clockIn).toLocaleDateString()}
                    </div>
                  </div>
                ),
                color: shift.status === 'ACTIVE' ? 'green' : 'blue'
              })) || []}
            />
          </div>
        )}
      </Drawer>
    </Card>
  )
}
