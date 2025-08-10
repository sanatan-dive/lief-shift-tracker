'use client'

import { useState } from 'react'
import { useMutation, useQuery } from '@apollo/client'
import { Card, Button, Table, Form, Input, InputNumber, Modal, Typography, Space, message } from 'antd'
import { EnvironmentOutlined, PlusOutlined, EditOutlined } from '@ant-design/icons'
import { GET_LOCATIONS, CREATE_LOCATION } from '@/lib/graphql/queries'
import { Location, CreateLocationInput } from '@/lib/graphql/types'

const { Title, Text } = Typography

export default function LocationManager() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form] = Form.useForm()

  const { data: locationsData, loading: locationsLoading, refetch } = useQuery(GET_LOCATIONS)
  
  const [createLocation] = useMutation(CREATE_LOCATION, {
    onCompleted: () => {
      message.success('Location created successfully!')
      setIsModalOpen(false)
      form.resetFields()
      refetch()
    },
    onError: (error) => {
      message.error(`Failed to create location: ${error.message}`)
    }
  })

  const locations: Location[] = locationsData?.locations || []

  const handleCreateLocation = async (values: CreateLocationInput) => {
    await createLocation({ variables: { input: values } })
  }

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <Space>
          <EnvironmentOutlined />
          <Text strong>{name}</Text>
        </Space>
      ),
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: 'Coordinates',
      key: 'coordinates',
      render: (record: Location) => (
        <Text type="secondary">
          {record.latitude.toFixed(6)}, {record.longitude.toFixed(6)}
        </Text>
      ),
    },
    {
      title: 'Radius (m)',
      dataIndex: 'radius',
      key: 'radius',
      render: (radius: number) => (
        <Text>{radius}m</Text>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Text type={isActive ? 'success' : 'secondary'}>
          {isActive ? 'Active' : 'Inactive'}
        </Text>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: () => (
        <Button icon={<EditOutlined />} type="link">
          Edit
        </Button>
      ),
    },
  ]

  return (
    <Card>
      <div style={{ padding: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <Title level={4} style={{ margin: 0, display: 'flex', alignItems: 'center' }}>
              <EnvironmentOutlined style={{ marginRight: '8px' }} />
              Location Management
            </Title>
            <Text type="secondary">Manage work locations and clock-in perimeters</Text>
          </div>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => setIsModalOpen(true)}
          >
            Add Location
          </Button>
        </div>

        <Table
          dataSource={locations}
          columns={columns}
          rowKey="id"
          loading={locationsLoading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} locations`,
          }}
          locale={{
            emptyText: 'No locations configured'
          }}
        />

        <Modal
          title="Add New Location"
          open={isModalOpen}
          onCancel={() => {
            setIsModalOpen(false)
            form.resetFields()
          }}
          footer={null}
          width={600}
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleCreateLocation}
            autoComplete="off"
          >
            <Form.Item
              label="Location Name"
              name="name"
              rules={[{ required: true, message: 'Please enter location name' }]}
            >
              <Input placeholder="e.g., Emergency Ward, ICU" />
            </Form.Item>

            <Form.Item
              label="Address"
              name="address"
              rules={[{ required: true, message: 'Please enter address' }]}
            >
              <Input.TextArea 
                rows={2}
                placeholder="Full address of the location"
              />
            </Form.Item>

            <div style={{ display: 'flex', gap: '16px' }}>
              <Form.Item
                label="Latitude"
                name="latitude"
                style={{ flex: 1 }}
                rules={[
                  { required: true, message: 'Please enter latitude' },
                  { type: 'number', min: -90, max: 90, message: 'Invalid latitude' }
                ]}
              >
                <InputNumber 
                  placeholder="e.g., 40.7128"
                  precision={6}
                  style={{ width: '100%' }}
                />
              </Form.Item>

              <Form.Item
                label="Longitude"
                name="longitude"
                style={{ flex: 1 }}
                rules={[
                  { required: true, message: 'Please enter longitude' },
                  { type: 'number', min: -180, max: 180, message: 'Invalid longitude' }
                ]}
              >
                <InputNumber 
                  placeholder="e.g., -74.0060"
                  precision={6}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </div>

            <Form.Item
              label="Clock-in Radius (meters)"
              name="radius"
              rules={[
                { required: true, message: 'Please enter radius' },
                { type: 'number', min: 10, max: 10000, message: 'Radius must be between 10m and 10km' }
              ]}
              initialValue={100}
            >
              <InputNumber 
                placeholder="100"
                min={10}
                max={10000}
                style={{ width: '100%' }}
                addonAfter="meters"
              />
            </Form.Item>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '24px' }}>
              <Button onClick={() => {
                setIsModalOpen(false)
                form.resetFields()
              }}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit">
                Create Location
              </Button>
            </div>
          </Form>
        </Modal>
      </div>
    </Card>
  )
}
