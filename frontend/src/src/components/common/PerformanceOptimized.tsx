import React, { memo, useMemo, useCallback } from 'react';
import { debounce } from 'lodash';

// Debounced input component for search
interface DebouncedInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  delay?: number;
  className?: string;
}

export const DebouncedInput = memo<DebouncedInputProps>(({ 
  value, 
  onChange, 
  placeholder = 'جستجو...', 
  delay = 300,
  className 
}) => {
  const debouncedOnChange = useMemo(
    () => debounce((newValue: string) => onChange(newValue), delay),
    [onChange, delay]
  );

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    debouncedOnChange(e.target.value);
  }, [debouncedOnChange]);

  return (
    <input
      type="text"
      defaultValue={value}
      onChange={handleChange}
      placeholder={placeholder}
      className={className}
    />
  );
});

DebouncedInput.displayName = 'DebouncedInput';

// Virtualized list component for large datasets
interface VirtualizedListProps<T> {
  items: T[];
  itemHeight: number;
  containerHeight: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  keyExtractor: (item: T, index: number) => string;
}

export const VirtualizedList = memo(<T,>({ 
  items, 
  itemHeight, 
  containerHeight, 
  renderItem, 
  keyExtractor 
}: VirtualizedListProps<T>) => {
  const visibleCount = Math.ceil(containerHeight / itemHeight);
  const [scrollTop, setScrollTop] = React.useState(0);
  
  const startIndex = Math.floor(scrollTop / itemHeight);
  const endIndex = Math.min(startIndex + visibleCount + 1, items.length);
  
  const visibleItems = useMemo(() => 
    items.slice(startIndex, endIndex),
    [items, startIndex, endIndex]
  );

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  return (
    <div
      style={{ 
        height: containerHeight, 
        overflow: 'auto',
        position: 'relative'
      }}
      onScroll={handleScroll}
    >
      <div style={{ height: items.length * itemHeight, position: 'relative' }}>
        <div style={{ transform: `translateY(${startIndex * itemHeight}px)` }}>
          {visibleItems.map((item, index) => (
            <div
              key={keyExtractor(item, startIndex + index)}
              style={{ height: itemHeight }}
            >
              {renderItem(item, startIndex + index)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

VirtualizedList.displayName = 'VirtualizedList';

// Memoized table component
interface MemoizedTableProps {
  data: any[];
  columns: Array<{
    key: string;
    title: string;
    render?: (value: any, record: any, index: number) => React.ReactNode;
  }>;
  loading?: boolean;
  onRowClick?: (record: any, index: number) => void;
}

export const MemoizedTable = memo<MemoizedTableProps>(({ 
  data, 
  columns, 
  loading = false,
  onRowClick 
}) => {
  const handleRowClick = useCallback((record: any, index: number) => {
    if (onRowClick) {
      onRowClick(record, index);
    }
  }, [onRowClick]);

  if (loading) {
    return <div>در حال بارگذاری...</div>;
  }

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          {columns.map(column => (
            <th key={column.key} style={{ border: '1px solid #ddd', padding: '8px' }}>
              {column.title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((record, index) => (
          <tr 
            key={index} 
            onClick={() => handleRowClick(record, index)}
            style={{ cursor: onRowClick ? 'pointer' : 'default' }}
          >
            {columns.map(column => (
              <td key={column.key} style={{ border: '1px solid #ddd', padding: '8px' }}>
                {column.render 
                  ? column.render(record[column.key], record, index)
                  : record[column.key]
                }
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
});

MemoizedTable.displayName = 'MemoizedTable';

export default {
  DebouncedInput,
  VirtualizedList,
  MemoizedTable,
};
