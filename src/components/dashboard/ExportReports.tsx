'use client'

import { useState } from 'react'
import { 
  Card, 
  Button, 
  Select, 
  DatePicker, 
  Space, 
  Typography, 
  Row, 
  Col,
  Form,
  Checkbox,
  message,
  Progress,
  Modal,
  Table
} from 'antd'
import { 
  DownloadOutlined, 
  FileExcelOutlined, 
  FilePdfOutlined,
  FileTextOutlined,
  MailOutlined,
  CalendarOutlined
} from '@ant-design/icons'
import { useQuery } from '@apollo/client'
import { GET_EXPORT_DATA } from '@/lib/graphql/queries'
import dayjs from 'dayjs'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import 'jspdf-autotable'

const { Title, Text } = Typography
const { RangePicker } = DatePicker
const { Option } = Select

interface ExportData {
  shifts: Array<{
    id: string
    user: { name: string; email: string; role: string }
    location: { name: string; address: string }
    clockIn: string
    clockOut?: string
    duration?: number
    notes?: string
    status: string
  }>
  users: Array<{
    id: string
    name: string
    email: string
    role: string
    totalHours: number
    shiftsCount: number
  }>
  locations: Array<{
    id: string
    name: string
    address: string
    totalShifts: number
    totalHours: number
  }>
}

interface ReportConfig {
  dateRange: [dayjs.Dayjs | null, dayjs.Dayjs | null]
  includeShifts: boolean
  includeUsers: boolean
  includeLocations: boolean
  includeSummary: boolean
  groupBy: 'user' | 'location' | 'date'
  filterByLocation?: string
  filterByRole?: string
  format: 'excel' | 'pdf' | 'csv'
}

export default function ExportReports() {
  const [reportConfig, setReportConfig] = useState<ReportConfig>({
    dateRange: [dayjs().subtract(30, 'days'), dayjs()],
    includeShifts: true,
    includeUsers: true,
    includeLocations: true,
    includeSummary: true,
    groupBy: 'user',
    format: 'excel'
  })
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [previewVisible, setPreviewVisible] = useState(false)
  const [previewData, setPreviewData] = useState<any[]>([])

  const { data, loading } = useQuery(GET_EXPORT_DATA, {
    variables: {
      startDate: reportConfig.dateRange[0]?.toISOString() || dayjs().subtract(30, 'days').toISOString(),
      endDate: reportConfig.dateRange[1]?.toISOString() || dayjs().toISOString(),
      locationId: reportConfig.filterByLocation,
      role: reportConfig.filterByRole
    }
  })

  const generateExcelReport = (exportData: ExportData) => {
    const workbook = XLSX.utils.book_new()

    if (reportConfig.includeShifts) {
      const shiftsData = exportData.shifts.map(shift => ({
        'Shift ID': shift.id,
        'Employee Name': shift.user.name,
        'Employee Email': shift.user.email,
        'Role': shift.user.role,
        'Location': shift.location.name,
        'Location Address': shift.location.address,
        'Clock In': new Date(shift.clockIn).toLocaleString(),
        'Clock Out': shift.clockOut ? new Date(shift.clockOut).toLocaleString() : 'In Progress',
        'Duration (hours)': shift.duration ? (shift.duration / 60).toFixed(2) : 'N/A',
        'Status': shift.status,
        'Notes': shift.notes || ''
      }))

      const shiftsWorksheet = XLSX.utils.json_to_sheet(shiftsData)
      XLSX.utils.book_append_sheet(workbook, shiftsWorksheet, 'Shifts')
    }

    if (reportConfig.includeUsers) {
      const usersData = exportData.users.map(user => ({
        'User ID': user.id,
        'Name': user.name,
        'Email': user.email,
        'Role': user.role,
        'Total Hours': user.totalHours.toFixed(2),
        'Total Shifts': user.shiftsCount
      }))

      const usersWorksheet = XLSX.utils.json_to_sheet(usersData)
      XLSX.utils.book_append_sheet(workbook, usersWorksheet, 'Users')
    }

    if (reportConfig.includeLocations) {
      const locationsData = exportData.locations.map(location => ({
        'Location ID': location.id,
        'Name': location.name,
        'Address': location.address,
        'Total Shifts': location.totalShifts,
        'Total Hours': location.totalHours.toFixed(2)
      }))

      const locationsWorksheet = XLSX.utils.json_to_sheet(locationsData)
      XLSX.utils.book_append_sheet(workbook, locationsWorksheet, 'Locations')
    }

    if (reportConfig.includeSummary) {
      const summaryData = [
        { 'Metric': 'Total Shifts', 'Value': exportData.shifts.length },
        { 'Metric': 'Total Users', 'Value': exportData.users.length },
        { 'Metric': 'Total Locations', 'Value': exportData.locations.length },
        { 'Metric': 'Total Hours Worked', 'Value': exportData.shifts.reduce((sum, shift) => sum + (shift.duration || 0), 0) / 60 },
        { 'Metric': 'Average Shift Duration', 'Value': (exportData.shifts.reduce((sum, shift) => sum + (shift.duration || 0), 0) / exportData.shifts.length / 60).toFixed(2) + ' hours' },
        { 'Metric': 'Report Generated', 'Value': new Date().toLocaleString() }
      ]

      const summaryWorksheet = XLSX.utils.json_to_sheet(summaryData)
      XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Summary')
    }

    const fileName = `lief-shift-report-${dayjs().format('YYYY-MM-DD')}.xlsx`
    XLSX.writeFile(workbook, fileName)
  }

  const generatePDFReport = (exportData: ExportData) => {
    const doc = new jsPDF()
    
    // Header
    doc.setFontSize(20)
    doc.text('Lief Shift Tracker Report', 20, 20)
    
    doc.setFontSize(12)
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 30)
    doc.text(`Period: ${reportConfig.dateRange[0]?.format('MM/DD/YYYY') || 'N/A'} - ${reportConfig.dateRange[1]?.format('MM/DD/YYYY') || 'N/A'}`, 20, 38)

    let yPosition = 50

    // Summary Section
    if (reportConfig.includeSummary) {
      doc.setFontSize(16)
      doc.text('Summary', 20, yPosition)
      yPosition += 10

      const summaryData = [
        ['Total Shifts', exportData.shifts.length.toString()],
        ['Total Users', exportData.users.length.toString()],
        ['Total Locations', exportData.locations.length.toString()],
        ['Total Hours Worked', (exportData.shifts.reduce((sum, shift) => sum + (shift.duration || 0), 0) / 60).toFixed(2)],
      ]

      ;(doc as any).autoTable({
        head: [['Metric', 'Value']],
        body: summaryData,
        startY: yPosition,
        margin: { left: 20 }
      })

      yPosition = (doc as any).lastAutoTable.finalY + 20
    }

    // Shifts Section
    if (reportConfig.includeShifts && yPosition < 250) {
      doc.setFontSize(16)
      doc.text('Shifts Details', 20, yPosition)
      yPosition += 10

      const shiftsData = exportData.shifts.slice(0, 20).map(shift => [
        shift.user.name,
        shift.location.name,
        new Date(shift.clockIn).toLocaleDateString(),
        shift.clockOut ? new Date(shift.clockOut).toLocaleDateString() : 'Active',
        shift.duration ? (shift.duration / 60).toFixed(1) + 'h' : 'N/A'
      ])

      ;(doc as any).autoTable({
        head: [['Employee', 'Location', 'Clock In', 'Clock Out', 'Duration']],
        body: shiftsData,
        startY: yPosition,
        margin: { left: 20 }
      })
    }

    const fileName = `lief-shift-report-${dayjs().format('YYYY-MM-DD')}.pdf`
    doc.save(fileName)
  }

  const generateCSVReport = (exportData: ExportData) => {
    if (reportConfig.includeShifts) {
      const shiftsData = exportData.shifts.map(shift => ({
        'Shift ID': shift.id,
        'Employee Name': shift.user.name,
        'Employee Email': shift.user.email,
        'Role': shift.user.role,
        'Location': shift.location.name,
        'Clock In': new Date(shift.clockIn).toLocaleString(),
        'Clock Out': shift.clockOut ? new Date(shift.clockOut).toLocaleString() : 'In Progress',
        'Duration (hours)': shift.duration ? (shift.duration / 60).toFixed(2) : 'N/A',
        'Status': shift.status
      }))

      const worksheet = XLSX.utils.json_to_sheet(shiftsData)
      const csv = XLSX.utils.sheet_to_csv(worksheet)
      
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `lief-shift-report-${dayjs().format('YYYY-MM-DD')}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const handleGenerateReport = async () => {
    if (!data?.exportData) {
      message.error('No data available for export')
      return
    }

    setIsGenerating(true)
    setGenerationProgress(0)

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setGenerationProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return prev
          }
          return prev + 10
        })
      }, 200)

      // Small delay to show progress
      await new Promise(resolve => setTimeout(resolve, 2000))

      switch (reportConfig.format) {
        case 'excel':
          generateExcelReport(data.exportData)
          break
        case 'pdf':
          generatePDFReport(data.exportData)
          break
        case 'csv':
          generateCSVReport(data.exportData)
          break
      }

      setGenerationProgress(100)
      message.success('Report generated successfully!')
      
      setTimeout(() => {
        setIsGenerating(false)
        setGenerationProgress(0)
      }, 1000)

    } catch (error) {
      console.error('Report generation failed:', error)
      message.error('Failed to generate report')
      setIsGenerating(false)
      setGenerationProgress(0)
    }
  }

  const handlePreviewReport = () => {
    if (!data?.exportData) {
      message.error('No data available for preview')
      return
    }

    const preview = data.exportData.shifts.slice(0, 10).map((shift: any, index: number) => ({
      key: index,
      employee: shift.user.name,
      location: shift.location.name,
      clockIn: new Date(shift.clockIn).toLocaleString(),
      clockOut: shift.clockOut ? new Date(shift.clockOut).toLocaleString() : 'Active',
      duration: shift.duration ? `${(shift.duration / 60).toFixed(1)}h` : 'N/A',
      status: shift.status
    }))

    setPreviewData(preview)
    setPreviewVisible(true)
  }

  const previewColumns = [
    { title: 'Employee', dataIndex: 'employee', key: 'employee' },
    { title: 'Location', dataIndex: 'location', key: 'location' },
    { title: 'Clock In', dataIndex: 'clockIn', key: 'clockIn' },
    { title: 'Clock Out', dataIndex: 'clockOut', key: 'clockOut' },
    { title: 'Duration', dataIndex: 'duration', key: 'duration' },
    { title: 'Status', dataIndex: 'status', key: 'status' }
  ]

  return (
    <Card>
      <Title level={4} style={{ marginBottom: '24px' }}>
        <FileTextOutlined style={{ marginRight: '8px' }} />
        Export Reports
      </Title>

      <Form layout="vertical">
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item label="Date Range">
              <RangePicker
                value={reportConfig.dateRange}
                onChange={(dates) => dates && setReportConfig(prev => ({ ...prev, dateRange: dates }))}
                style={{ width: '100%' }}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item label="Group By">
              <Select
                value={reportConfig.groupBy}
                onChange={(value) => setReportConfig(prev => ({ ...prev, groupBy: value }))}
                style={{ width: '100%' }}
              >
                <Option value="user">User</Option>
                <Option value="location">Location</Option>
                <Option value="date">Date</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item label="Format">
              <Select
                value={reportConfig.format}
                onChange={(value) => setReportConfig(prev => ({ ...prev, format: value }))}
                style={{ width: '100%' }}
              >
                <Option value="excel">
                  <Space>
                    <FileExcelOutlined />
                    Excel
                  </Space>
                </Option>
                <Option value="pdf">
                  <Space>
                    <FilePdfOutlined />
                    PDF
                  </Space>
                </Option>
                <Option value="csv">
                  <Space>
                    <FileTextOutlined />
                    CSV
                  </Space>
                </Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item label="Filter by Location">
              <Select
                value={reportConfig.filterByLocation}
                onChange={(value) => setReportConfig(prev => ({ ...prev, filterByLocation: value }))}
                placeholder="All locations"
                allowClear
                style={{ width: '100%' }}
              >
                {data?.locations?.map((location: any) => (
                  <Option key={location.id} value={location.id}>
                    {location.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Filter by Role">
              <Select
                value={reportConfig.filterByRole}
                onChange={(value) => setReportConfig(prev => ({ ...prev, filterByRole: value }))}
                placeholder="All roles"
                allowClear
                style={{ width: '100%' }}
              >
                <Option value="MANAGER">Manager</Option>
                <Option value="CARE_WORKER">Care Worker</Option>
                <Option value="ADMIN">Admin</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="Include in Report">
          <Checkbox.Group
            value={[
              reportConfig.includeShifts && 'shifts',
              reportConfig.includeUsers && 'users',
              reportConfig.includeLocations && 'locations',
              reportConfig.includeSummary && 'summary'
            ].filter(Boolean)}
            onChange={(values) => {
              setReportConfig(prev => ({
                ...prev,
                includeShifts: values.includes('shifts'),
                includeUsers: values.includes('users'),
                includeLocations: values.includes('locations'),
                includeSummary: values.includes('summary')
              }))
            }}
          >
            <Checkbox value="shifts">Shift Details</Checkbox>
            <Checkbox value="users">User Summary</Checkbox>
            <Checkbox value="locations">Location Summary</Checkbox>
            <Checkbox value="summary">Report Summary</Checkbox>
          </Checkbox.Group>
        </Form.Item>

        {isGenerating && (
          <div style={{ marginBottom: '16px' }}>
            <Text>Generating report...</Text>
            <Progress percent={generationProgress} size="small" />
          </div>
        )}

        <Form.Item>
          <Space>
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={handleGenerateReport}
              loading={isGenerating}
              disabled={loading}
            >
              Generate Report
            </Button>
            <Button
              icon={<CalendarOutlined />}
              onClick={handlePreviewReport}
              disabled={loading}
            >
              Preview Data
            </Button>
            <Button
              icon={<MailOutlined />}
              disabled={loading}
            >
              Schedule Report
            </Button>
          </Space>
        </Form.Item>
      </Form>

      <Modal
        title="Report Preview"
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={null}
        width={1000}
      >
        <Table
          dataSource={previewData}
          columns={previewColumns}
          pagination={{ pageSize: 5 }}
          size="small"
        />
        <Text type="secondary" style={{ display: 'block', marginTop: '16px' }}>
          Showing first 10 records. Full report will contain all data within the selected date range.
        </Text>
      </Modal>
    </Card>
  )
}
