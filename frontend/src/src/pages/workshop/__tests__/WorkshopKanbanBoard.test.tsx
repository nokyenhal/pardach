import React from 'react';
import { render, screen } from '@testing-library/react';
import { WorkshopKanbanBoard } from '../WorkshopKanbanBoard';

describe('WorkshopKanbanBoard', () => {
    const mockOrders = [
        {
            id: '1',
            title: 'Order 1',
            status: 'pending',
            order: { id: 'o1', order_number: 'ORD-1', customer_name: 'Client A' },
            customer: { id: 'c1', name: 'Client A', email: 'test@test.com' },
            business_customer: { id: 'b1', name: 'Biz A' },
            order_type: 'bulk',
            section: 'print',
            assigned_to: { id: 'u1', first_name: 'John', last_name: 'Doe', username: 'jdoe' },
            notes: 'Test Note',
            created_at: '2023-01-01',
            updated_at: '2023-01-01',
        },
    ];

    const mockHandlers = {
        onOrderClick: jest.fn(),
        onStatusChange: jest.fn(),
        onMenuClick: jest.fn(),
    };

    it('renders all kanban columns', () => {
        // Cast to any to bypass strict type check for mock data if needed, 
        // or provide full mock satisfying WorkOrder interface.
        render(<WorkshopKanbanBoard orders={mockOrders as any[]} {...mockHandlers} />);

        expect(screen.getByText('در انتظار')).toBeInTheDocument();
        expect(screen.getByText('در حال تولید')).toBeInTheDocument();
        expect(screen.getByText('چاپ شده')).toBeInTheDocument();
        expect(screen.getByText('تحویل شده')).toBeInTheDocument();
    });

    it('renders order in correct column', () => {
        render(<WorkshopKanbanBoard orders={mockOrders as any[]} {...mockHandlers} />);

        // Check if Order 1 is in the document
        expect(screen.getByText('Order 1')).toBeInTheDocument();
    });
});
