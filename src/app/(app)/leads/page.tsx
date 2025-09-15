'use client';

import { useState } from 'react';
import { Header } from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Target } from 'lucide-react';
import type { Lead } from '@/lib/types';
import { leads as initialLeads } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';

const DAILY_GOAL = 10;

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [newLead, setNewLead] = useState({ businessName: '', address: '', contactPerson: '' });
  const { toast } = useToast();

  const progress = (leads.length / DAILY_GOAL) * 100;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewLead(prev => ({ ...prev, [name]: value }));
  };

  const handleAddLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLead.businessName || !newLead.address) {
        toast({
            variant: 'destructive',
            title: 'Missing Information',
            description: 'Please fill out at least Business Name and Address.',
          });
      return;
    }
    const newLeadData: Lead = {
      id: (leads.length + 1).toString(),
      ...newLead,
      status: 'Visited',
      date: new Date().toISOString(),
    };
    setLeads(prev => [newLeadData, ...prev]);
    setNewLead({ businessName: '', address: '', contactPerson: '' });
    toast({
        title: 'Lead Added',
        description: `${newLead.businessName} has been successfully added.`,
    });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header title="Lead Tracking" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="font-headline">Add New Prospect</CardTitle>
              <CardDescription>Log a new business you visited today.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddLead} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="businessName">Business Name</Label>
                  <Input id="businessName" name="businessName" value={newLead.businessName} onChange={handleInputChange} placeholder="e.g. Supermercado El Sol" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" name="address" value={newLead.address} onChange={handleInputChange} placeholder="e.g. Av. Principal 123" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPerson">Contact Person (Optional)</Label>
                  <Input id="contactPerson" name="contactPerson" value={newLead.contactPerson} onChange={handleInputChange} placeholder="e.g. Carlos Ruiz" />
                </div>
                <Button type="submit" className="w-full">
                  <PlusCircle />
                  Add Prospect
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="md:col-span-2 lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-headline">Daily Progress</CardTitle>
              <div className='flex items-center gap-2 text-sm text-muted-foreground pt-1'>
                <Target className="h-4 w-4 text-primary" />
                <span>Goal: {DAILY_GOAL} prospects visited</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-primary">{leads.length} / {DAILY_GOAL}</span>
                    <span className="text-sm font-medium">{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} />
              </div>
              <div className="max-h-96 overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Business Name</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leads.map((lead) => (
                      <TableRow key={lead.id}>
                        <TableCell className="font-medium">{lead.businessName}</TableCell>
                        <TableCell>{lead.address}</TableCell>
                        <TableCell>{lead.status}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
