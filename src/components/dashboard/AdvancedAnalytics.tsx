'use client'

import { useEffect, useRef, useState } from 'react'
import { Card, Typography, Select, DatePicker, Space, Spin } from 'antd'
import { useQuery } from '@apollo/client'
import * as d3 from 'd3'
import { GET_ANALYTICS_DATA } from '@/lib/graphql/queries'
import dayjs from 'dayjs'

const { Title, Text } = Typography
const { RangePicker } = DatePicker
const { Option } = Select

interface ShiftDataPoint {
  date: string
  hours: number
  staff: number
  location: string
  userId: string
}

interface Location {
  id: string
  name: string
}

// Define node interface for D3 simulation
interface FlowNode extends d3.SimulationNodeDatum {
  id: string
  value: number
}

interface AdvancedAnalyticsProps {
  className?: string
}

export default function AdvancedAnalytics({ className }: AdvancedAnalyticsProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [dateRange, setDateRange] = useState([
    dayjs().subtract(30, 'days'),
    dayjs()
  ])
  const [selectedLocation, setSelectedLocation] = useState<string>('all')
  const [viewType, setViewType] = useState<'timeline' | 'heatmap' | 'flow'>('timeline')

  const { data, loading } = useQuery(GET_ANALYTICS_DATA, {
    variables: {
      startDate: dateRange[0].toISOString(),
      endDate: dateRange[1].toISOString(),
      locationId: selectedLocation === 'all' ? null : selectedLocation
    }
  })

  useEffect(() => {
    if (data && svgRef.current) {
      switch (viewType) {
        case 'timeline':
          renderTimelineChart(data.analyticsData)
          break
        case 'heatmap':
          renderHeatmap(data.analyticsData)
          break
        case 'flow':
          renderFlowDiagram(d3.select('#flow-chart'), data.analyticsData)
          break
      }
    }
  }, [data, viewType, dateRange])

  const renderTimelineChart = (analyticsData: ShiftDataPoint[]) => {
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const margin = { top: 20, right: 80, bottom: 40, left: 50 }
    const width = 800 - margin.left - margin.right
    const height = 400 - margin.top - margin.bottom

    const container = svg
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`)

    // Process data
    const groupedData = d3.group(analyticsData, d => d.date)
    const timelineData = Array.from(groupedData, ([date, values]) => ({
      date: new Date(date),
      totalHours: d3.sum(values, d => d.hours),
      totalStaff: new Set(values.map(d => d.userId)).size,
      avgHours: d3.mean(values, d => d.hours) || 0
    }))

    // Scales
    const xScale = d3.scaleTime()
      .domain(d3.extent(timelineData, d => d.date) as [Date, Date])
      .range([0, width])

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(timelineData, d => d.totalHours) || 0])
      .range([height, 0])

    const staffScale = d3.scaleLinear()
      .domain([0, d3.max(timelineData, d => d.totalStaff) || 0])
      .range([height, 0])

    // Line generators
    const hoursLine = d3.line<typeof timelineData[0]>()
      .x(d => xScale(d.date))
      .y(d => yScale(d.totalHours))
      .curve(d3.curveMonotoneX)

    const staffLine = d3.line<typeof timelineData[0]>()
      .x(d => xScale(d.date))
      .y(d => staffScale(d.totalStaff))
      .curve(d3.curveMonotoneX)

    // Add axes
    const xAxis = container.append('g')
      .attr('transform', `translate(0,${height})`)
    
    const xAxisGen = d3.axisBottom(xScale).tickFormat((d) => d3.timeFormat('%m/%d')(d as Date))
    xAxis.call(xAxisGen)

    const yAxis = container.append('g')
    const yAxisGen = d3.axisLeft(yScale)
    yAxis.call(yAxisGen)

    container.append('g')
      .attr('transform', `translate(${width},0)`)
      .call(d3.axisRight(staffScale))

    // Add lines
    container.append('path')
      .datum(timelineData)
      .attr('fill', 'none')
      .attr('stroke', '#1890ff')
      .attr('stroke-width', 2)
      .attr('d', hoursLine)

    container.append('path')
      .datum(timelineData)
      .attr('fill', 'none')
      .attr('stroke', '#52c41a')
      .attr('stroke-width', 2)
      .attr('d', staffLine)

    // Add dots
    container.selectAll('.hours-dot')
      .data(timelineData)
      .enter().append('circle')
      .attr('class', 'hours-dot')
      .attr('cx', d => xScale(d.date))
      .attr('cy', d => yScale(d.totalHours))
      .attr('r', 4)
      .attr('fill', '#1890ff')

    container.selectAll('.staff-dot')
      .data(timelineData)
      .enter().append('circle')
      .attr('class', 'staff-dot')
      .attr('cx', d => xScale(d.date))
      .attr('cy', d => staffScale(d.totalStaff))
      .attr('r', 4)
      .attr('fill', '#52c41a')

    // Add legend
    const legend = container.append('g')
      .attr('transform', `translate(${width + 10}, 20)`)

    legend.append('circle')
      .attr('cx', 0)
      .attr('cy', 0)
      .attr('r', 4)
      .attr('fill', '#1890ff')

    legend.append('text')
      .attr('x', 10)
      .attr('y', 5)
      .text('Total Hours')
      .style('font-size', '12px')

    legend.append('circle')
      .attr('cx', 0)
      .attr('cy', 20)
      .attr('r', 4)
      .attr('fill', '#52c41a')

    legend.append('text')
      .attr('x', 10)
      .attr('y', 25)
      .text('Staff Count')
      .style('font-size', '12px')
  }

  const renderHeatmap = (analyticsData: ShiftDataPoint[]) => {
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const margin = { top: 50, right: 50, bottom: 50, left: 50 }
    const width = 800 - margin.left - margin.right
    const height = 400 - margin.top - margin.bottom

    const container = svg
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`)

    // Process data for heatmap (day of week vs hour of day)
    const heatmapData: Array<{day: number, hour: number, value: number}> = []
    
    analyticsData.forEach(d => {
      const date = new Date(d.date)
      const day = date.getDay()
      const hour = date.getHours()
      
      const existing = heatmapData.find(item => item.day === day && item.hour === hour)
      if (existing) {
        existing.value += d.hours
      } else {
        heatmapData.push({ day, hour, value: d.hours })
      }
    })

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const hours = Array.from({length: 24}, (_, i) => i)

    const xScale = d3.scaleBand()
      .domain(hours.map(String))
      .range([0, width])
      .padding(0.1)

    const yScale = d3.scaleBand()
      .domain(days)
      .range([0, height])
      .padding(0.1)

    const colorScale = d3.scaleSequential(d3.interpolateBlues)
      .domain([0, d3.max(heatmapData, d => d.value) || 0])

    // Add rectangles
    container.selectAll('.heatmap-rect')
      .data(heatmapData)
      .enter().append('rect')
      .attr('class', 'heatmap-rect')
      .attr('x', d => xScale(String(d.hour)) || 0)
      .attr('y', d => yScale(days[d.day]) || 0)
      .attr('width', xScale.bandwidth())
      .attr('height', yScale.bandwidth())
      .attr('fill', d => colorScale(d.value))
      .attr('stroke', '#fff')
      .attr('stroke-width', 1)

    // Add axes
    container.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(xScale))

    container.append('g')
      .call(d3.axisLeft(yScale))

    // Add labels
    container.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('y', 0 - margin.left)
      .attr('x', 0 - (height / 2))
      .attr('dy', '1em')
      .style('text-anchor', 'middle')
      .text('Day of Week')

    container.append('text')
      .attr('transform', `translate(${width / 2}, ${height + margin.bottom})`)
      .style('text-anchor', 'middle')
      .text('Hour of Day')
  }

  const renderFlowDiagram = (container: d3.Selection<d3.BaseType, unknown, HTMLElement, unknown>, analyticsData: ShiftDataPoint[]) => {
    const svg = container.select('svg')
    svg.selectAll('*').remove()

    const width = 800
    const height = 400

    svg.attr('width', width).attr('height', height)

    // Process data for flow diagram (location transitions)
    const locationFlow = d3.group(analyticsData, d => d.location)
    const nodes: FlowNode[] = Array.from(locationFlow.keys()).map(location => ({
      id: location,
      value: locationFlow.get(location)?.reduce((sum, d) => sum + d.hours, 0) || 0
    }))

    const simulation = d3.forceSimulation<FlowNode>(nodes)
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(50))

    const radiusScale = d3.scaleSqrt()
      .domain([0, d3.max(nodes, d => d.value) || 0])
      .range([10, 50])

    const colorScale = d3.scaleOrdinal(d3.schemeCategory10)

    const nodeElements = svg.selectAll('.node')
      .data(nodes)
      .enter().append('g')
      .attr('class', 'node')

    nodeElements.append('circle')
      .attr('r', d => radiusScale(d.value))
      .attr('fill', d => colorScale(d.id))
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)

    nodeElements.append('text')
      .text(d => d.id)
      .attr('text-anchor', 'middle')
      .attr('dy', '.3em')
      .style('font-size', '12px')
      .style('fill', 'white')

    simulation.on('tick', () => {
      nodeElements
        .attr('transform', d => `translate(${d.x},${d.y})`)
    })
  }

  return (
    <Card className={className}>
      <div style={{ marginBottom: '24px' }}>
        <Title level={4}>Advanced Analytics</Title>
        <Space wrap>
          <Select
            value={viewType}
            onChange={setViewType}
            style={{ width: 150 }}
          >
            <Option value="timeline">Timeline</Option>
            <Option value="heatmap">Heatmap</Option>
            <Option value="flow">Flow Diagram</Option>
          </Select>
          
          <Select
            value={selectedLocation}
            onChange={setSelectedLocation}
            style={{ width: 200 }}
            placeholder="Select location"
          >
            <Option value="all">All Locations</Option>
            {data?.locations?.map((location: Location) => (
              <Option key={location.id} value={location.id}>
                {location.name}
              </Option>
            ))}
          </Select>
          
          <RangePicker
            value={[dateRange[0] || null, dateRange[1] || null]}
            onChange={(dates) => dates && setDateRange(dates.filter(Boolean) as dayjs.Dayjs[])}
            format="MM/DD/YYYY"
          />
        </Space>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <Spin size="large" />
          <Text style={{ display: 'block', marginTop: '16px' }}>
            Loading analytics data...
          </Text>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <svg ref={svgRef}></svg>
        </div>
      )}
    </Card>
  )
}
