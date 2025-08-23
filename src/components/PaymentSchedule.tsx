import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ArrowUp, ArrowDown, MagnifyingGlass } from '@phosphor-icons/react';
import type { PaymentDetail } from '@/lib/mortgage-types';
import { formatCurrencyDetailed } from '@/lib/mortgage-calculator';

interface PaymentScheduleProps {
  payments: PaymentDetail[];
}

type SortField = keyof PaymentDetail;
type SortDirection = 'asc' | 'desc';

export function PaymentSchedule({ payments }: PaymentScheduleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('paymentNumber');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  const handleSort = (field: SortField) => {
    if (field === sortField) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filteredPayments = payments.filter(payment => {
    const searchLower = searchTerm.toLowerCase();
    return (
      payment.date.includes(searchLower) ||
      payment.paymentNumber.toString().includes(searchLower) ||
      formatCurrencyDetailed(payment.totalPayment).toLowerCase().includes(searchLower)
    );
  });

  const sortedPayments = [...filteredPayments].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    } else {
      const aStr = String(aValue);
      const bStr = String(bValue);
      return sortDirection === 'asc' 
        ? aStr.localeCompare(bStr)
        : bStr.localeCompare(aStr);
    }
  });

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedPayments = sortedPayments.slice(startIndex, endIndex);
  const totalPages = Math.ceil(sortedPayments.length / itemsPerPage);

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? 
      <ArrowUp className="w-4 h-4" /> : 
      <ArrowDown className="w-4 h-4" />;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Schedule</CardTitle>
        <div className="flex gap-4 items-center">
          <div className="relative flex-1 max-w-sm">
            <MagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search payments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="text-sm text-muted-foreground">
            Showing {startIndex + 1}-{Math.min(endIndex, sortedPayments.length)} of {sortedPayments.length} payments
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('paymentNumber')}
                >
                  <div className="flex items-center gap-2">
                    Payment #
                    <SortIcon field="paymentNumber" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('date')}
                >
                  <div className="flex items-center gap-2">
                    Date
                    <SortIcon field="date" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50 text-right"
                  onClick={() => handleSort('principalPayment')}
                >
                  <div className="flex items-center gap-2 justify-end">
                    Principal
                    <SortIcon field="principalPayment" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50 text-right"
                  onClick={() => handleSort('interestPayment')}
                >
                  <div className="flex items-center gap-2 justify-end">
                    Interest
                    <SortIcon field="interestPayment" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50 text-right"
                  onClick={() => handleSort('propertyTax')}
                >
                  <div className="flex items-center gap-2 justify-end">
                    Property Tax
                    <SortIcon field="propertyTax" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50 text-right"
                  onClick={() => handleSort('insurance')}
                >
                  <div className="flex items-center gap-2 justify-end">
                    Insurance
                    <SortIcon field="insurance" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50 text-right"
                  onClick={() => handleSort('extraPrincipal')}
                >
                  <div className="flex items-center gap-2 justify-end">
                    Extra Principal
                    <SortIcon field="extraPrincipal" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50 text-right"
                  onClick={() => handleSort('totalPayment')}
                >
                  <div className="flex items-center gap-2 justify-end">
                    Total Payment
                    <SortIcon field="totalPayment" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50 text-right"
                  onClick={() => handleSort('remainingBalance')}
                >
                  <div className="flex items-center gap-2 justify-end">
                    Remaining Balance
                    <SortIcon field="remainingBalance" />
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedPayments.map((payment) => (
                <TableRow key={payment.paymentNumber} className="hover:bg-muted/50">
                  <TableCell className="font-medium">{payment.paymentNumber}</TableCell>
                  <TableCell>{formatDate(payment.date)}</TableCell>
                  <TableCell className="text-right font-mono">
                    {formatCurrencyDetailed(payment.principalPayment)}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {formatCurrencyDetailed(payment.interestPayment)}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {formatCurrencyDetailed(payment.propertyTax)}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {formatCurrencyDetailed(payment.insurance)}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {payment.extraPrincipal > 0 ? (
                      <span className="text-secondary font-semibold">
                        {formatCurrencyDetailed(payment.extraPrincipal)}
                      </span>
                    ) : (
                      formatCurrencyDetailed(payment.extraPrincipal)
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono font-semibold">
                    {formatCurrencyDetailed(payment.totalPayment)}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {formatCurrencyDetailed(payment.remainingBalance)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <div className="flex gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = currentPage <= 3 ? i + 1 : currentPage - 2 + i;
                if (page > totalPages) return null;
                return (
                  <Button
                    key={page}
                    variant={page === currentPage ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Button>
                );
              })}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}