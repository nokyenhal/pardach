import React from 'react';
import { Card, CardContent, CardHeader, CardActions } from '@mui/material';

export { Card, CardContent, CardHeader, CardActions };

export const CardTitle = ({ children, ...props }: any) => (
  <CardHeader title={children} {...props} />
);
