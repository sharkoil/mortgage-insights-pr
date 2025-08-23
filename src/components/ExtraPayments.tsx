import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, DollarSign } from '@phosphor-icons/react';
import type { ExtraPayment } from '@/lib/mortgage-types';
import { formatCurrency } from '@/lib/mortgage-calculator';

interface ExtraPaymentsProps {
  extraPayments: ExtraPayment[];
  onExtraPaymentsChange: (payments: ExtraPayment[]) => void;
  totalPayments: number;
}

export function ExtraPayments({ extraPayments, onExtraPaymentsChange, totalPayments }: ExtraPaymentsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newPayment, setNewPayment] = useState<Partial<ExtraPayment>>({
    amount: 0,
    startPayment: 1,
    type: 'recurring'
  });

  const addExtraPayment = () => {
    if (newPayment.amount && newPayment.startPayment && newPayment.type) {
      const payment: ExtraPayment = {
        id: Math.random().toString(36).substr(2, 9),
        amount: newPayment.amount,
        startPayment: newPayment.startPayment,
        endPayment: newPayment.endPayment,
        type: newPayment.type
      };

      onExtraPaymentsChange([...extraPayments, payment]);
      setNewPayment({
        amount: 0,
        startPayment: 1,
        type: 'recurring'
      });
      setIsDialogOpen(false);
    }
  };

  const removeExtraPayment = (id: string) => {
    onExtraPaymentsChange(extraPayments.filter(p => p.id !== id));
  };

  const getPaymentDescription = (payment: ExtraPayment) => {
    if (payment.type === 'one-time') {
      return `One-time payment of ${formatCurrency(payment.amount)} on payment #${payment.startPayment}`;
    } else {
      const endText = payment.endPayment ? ` through payment #${payment.endPayment}` : ' for remaining term';
      return `${formatCurrency(payment.amount)} extra starting payment #${payment.startPayment}${endText}`;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-accent" />
            Extra Payments
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Add Payment
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Extra Payment</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="extra-amount">Payment Amount</Label>
                  <Input
                    id="extra-amount"
                    type="number"
                    value={newPayment.amount || ''}
                    onChange={(e) => setNewPayment({ ...newPayment, amount: parseFloat(e.target.value) || 0 })}
                    placeholder="500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payment-type">Payment Type</Label>
                  <Select
                    value={newPayment.type}
                    onValueChange={(value: 'one-time' | 'recurring') => setNewPayment({ ...newPayment, type: value })}
                  >
                    <SelectTrigger id="payment-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="one-time">One-time Payment</SelectItem>
                      <SelectItem value="recurring">Recurring Payment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="start-payment">
                    {newPayment.type === 'one-time' ? 'Payment Number' : 'Start at Payment #'}
                  </Label>
                  <Input
                    id="start-payment"
                    type="number"
                    min="1"
                    max={totalPayments}
                    value={newPayment.startPayment || ''}
                    onChange={(e) => setNewPayment({ ...newPayment, startPayment: parseInt(e.target.value) || 1 })}
                  />
                </div>

                {newPayment.type === 'recurring' && (
                  <div className="space-y-2">
                    <Label htmlFor="end-payment">End at Payment # (optional)</Label>
                    <Input
                      id="end-payment"
                      type="number"
                      min={newPayment.startPayment || 1}
                      max={totalPayments}
                      value={newPayment.endPayment || ''}
                      onChange={(e) => setNewPayment({ 
                        ...newPayment, 
                        endPayment: e.target.value ? parseInt(e.target.value) : undefined 
                      })}
                      placeholder="Leave empty for entire remaining term"
                    />
                  </div>
                )}

                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={addExtraPayment} disabled={!newPayment.amount || !newPayment.startPayment}>
                    Add Payment
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {extraPayments.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <DollarSign className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No extra payments configured.</p>
            <p className="text-sm">Add extra payments to see their impact on your mortgage.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {extraPayments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={payment.type === 'one-time' ? 'secondary' : 'default'}>
                      {payment.type === 'one-time' ? 'One-time' : 'Recurring'}
                    </Badge>
                    <span className="font-semibold text-accent">
                      {formatCurrency(payment.amount)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {getPaymentDescription(payment)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeExtraPayment(payment.id)}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}