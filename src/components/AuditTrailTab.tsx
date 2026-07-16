"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AuditLog } from '@/utils/db';
import { History, RefreshCw } from 'lucide-react';

interface AuditTrailTabProps {
  logs: AuditLog[];
  onRefresh: () => void;
}

export const AuditTrailTab = ({ logs, onRefresh }: AuditTrailTabProps) => {
  return (
    <Card className="shadow-lg border-2 border-indigo-500/10">
      <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b flex flex-row justify-between items-center">
        <div>
          <CardTitle className="text-lg flex items-center gap-2 text-slate-900 dark:text-slate-100">
            <History className="h-5 w-5 text-indigo-600" /> Complete Audit Security Trail
          </CardTitle>
          <CardDescription>
            Permanent auditable log of administrative bypasses, score lockouts, logins, and settings shifts.
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={onRefresh} className="gap-1.5 h-8 font-bold border-slate-300">
          <RefreshCw className="h-3 w-3" /> Refresh Logs
        </Button>
      </CardHeader>
      <CardContent className="p-0 max-h-[500px] overflow-y-auto">
        <Table>
          <TableHeader className="bg-slate-100/50 sticky top-0">
            <TableRow>
              <TableHead className="w-44 font-bold">Timestamp</TableHead>
              <TableHead className="w-52 font-bold">Triggered By</TableHead>
              <TableHead className="w-48 font-bold">Action Event</TableHead>
              <TableHead className="font-bold">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map(log => (
              <TableRow key={log.id} className="hover:bg-slate-50/50">
                <TableCell className="font-mono text-xs text-slate-500">
                  {new Date(log.timestamp).toLocaleString()}
                </TableCell>
                <TableCell className="font-extrabold text-slate-800 dark:text-slate-100 text-xs">
                  {log.userFullName}
                </TableCell>
                <TableCell>
                  <Badge className="bg-slate-100 border-none text-slate-700 hover:bg-slate-100 font-mono font-bold text-[10px]">
                    {log.action}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-slate-600 leading-relaxed font-medium">
                  {log.details}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};