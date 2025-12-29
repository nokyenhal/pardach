import React, { useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Card,
    CardContent,
    Chip,
    Grid,
    Badge,
    IconButton,
    Tooltip,
} from '@mui/material';
import {
    Visibility as ViewIcon,
    Print as PrintingIcon,
    LocalShipping as DeliveryIcon,
    MoreVert as MoreVertIcon,
} from '@mui/icons-material';
import { WorkOrder } from '../../shared/types/workshop.types';

interface WorkshopKanbanBoardProps {
    orders: WorkOrder[];
    onOrderClick: (orderId: string) => void;
    onStatusChange: (orderId: string, newStatus: string) => Promise<void>;
    onMenuClick: (event: React.MouseEvent<HTMLElement>, orderId: string) => void;
}

const KANBAN_COLUMNS = [
    {
        id: 'pending',
        title: 'در انتظار',
        color: '#ff9800',
        allowedDrop: ['pending']
    },
    {
        id: 'in_progress',
        title: 'در حال تولید',
        color: '#2196f3',
        allowedDrop: ['pending', 'in_progress']
    },
    {
        id: 'printed',
        title: 'چاپ شده',
        color: '#4caf50',
        allowedDrop: ['in_progress', 'printed']
    },
    {
        id: 'delivered',
        title: 'تحویل شده',
        color: '#9e9e9e',
        allowedDrop: ['printed', 'delivered']
    }
];

export const WorkshopKanbanBoard: React.FC<WorkshopKanbanBoardProps> = ({
    orders,
    onOrderClick,
    onStatusChange,
    onMenuClick
}) => {
    const [draggedOrderId, setDraggedOrderId] = useState<string | null>(null);

    const getOrdersByStatus = (status: string) => {
        return orders.filter(order => order.status === status);
    };

    const handleDragStart = (e: React.DragEvent, orderId: string) => {
        setDraggedOrderId(orderId);
        e.dataTransfer.setData('text/plain', orderId);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = async (e: React.DragEvent, targetStatus: string) => {
        e.preventDefault();
        const orderId = e.dataTransfer.getData('text/plain');

        if (orderId && targetStatus) {
            // Find the order to check current status if needed
            const order = orders.find(o => o.id === orderId);
            if (order && order.status !== targetStatus) {
                await onStatusChange(orderId, targetStatus);
            }
        }
        setDraggedOrderId(null);
    };

    return (
        <Box sx={{ flexGrow: 1, overflowX: 'auto', pb: 2 }}>
            <Grid container spacing={2} sx={{ minWidth: 1000 }}>
                {KANBAN_COLUMNS.map((column) => {
                    const columnOrders = getOrdersByStatus(column.id);

                    return (
                        <Grid item xs={3} key={column.id}>
                            <Paper
                                sx={{
                                    p: 2,
                                    minHeight: '600px',
                                    bgcolor: `${column.color}08`, // Light background
                                    borderTop: `4px solid ${column.color}`,
                                    height: '100%',
                                }}
                                onDragOver={handleDragOver}
                                onDrop={(e) => handleDrop(e, column.id)}
                            >
                                {/* Header */}
                                <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                                    <Box display="flex" alignItems="center" gap={1}>
                                        <Typography variant="subtitle1" fontWeight="bold">
                                            {column.title}
                                        </Typography>
                                        <Badge badgeContent={columnOrders.length} color="primary" />
                                    </Box>
                                </Box>

                                {/* Orders Stack */}
                                <Box display="flex" flexDirection="column" gap={2}>
                                    {columnOrders.map((order) => (
                                        <Card
                                            key={order.id}
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, order.id)}
                                            onClick={() => onOrderClick(order.id)}
                                            sx={{
                                                cursor: 'grab',
                                                '&:hover': { boxShadow: 3 },
                                                transition: 'box-shadow 0.2s',
                                                opacity: draggedOrderId === order.id ? 0.5 : 1,
                                            }}
                                        >
                                            <CardContent sx={{ p: '16px !important' }}>
                                                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                                                    <Typography variant="subtitle2" noWrap sx={{ fontWeight: 'bold' }}>
                                                        {order.title || `سفارش #${order.order_number}`}
                                                    </Typography>
                                                    <IconButton
                                                        size="small"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onMenuClick(e, order.id);
                                                        }}
                                                    >
                                                        <MoreVertIcon fontSize="small" />
                                                    </IconButton>
                                                </Box>

                                                <Typography variant="caption" display="block" color="text.secondary" mb={1}>
                                                    {order.customer_name || 'مشتری ناشناس'}
                                                </Typography>

                                                <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
                                                    <Chip
                                                        label={order.priority || 'عادی'}
                                                        size="small"
                                                        color={order.priority === 'high' ? 'error' : 'default'}
                                                        variant="outlined"
                                                    />
                                                    {order.due_date && (
                                                        <Typography variant="caption" color="error">
                                                            {new Date(order.due_date).toLocaleDateString('fa-IR')}
                                                        </Typography>
                                                    )}
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    ))}

                                    {columnOrders.length === 0 && (
                                        <Box
                                            sx={{
                                                p: 3,
                                                border: '2px dashed rgba(0,0,0,0.1)',
                                                borderRadius: 1,
                                                textAlign: 'center',
                                                color: 'text.secondary'
                                            }}
                                        >
                                            <Typography variant="body2">خالی</Typography>
                                        </Box>
                                    )}
                                </Box>
                            </Paper>
                        </Grid>
                    );
                })}
            </Grid>
        </Box>
    );
};
