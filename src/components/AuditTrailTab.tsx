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
      <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 sm:p-6">
        <div>
          <CardTitle className="text-base sm:text-lg flex items-center gap-2 text-slate-900 dark:text-slate-100">
            <History className="h-5 w-5 text-indigo-600 shrink-0" /> Complete Audit Security Trail
          </CardTitle>
          <CardDescription className="text-xs">
            Permanent auditable log of administrative bypasses, score lockouts, logins, and settings shifts.
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={onRefresh} className="gap-1.5 h-10 sm:h-8 font-bold border-slate-300 w-full sm:w-auto justify-center text-xs sm:text-sm">
          <RefreshCw className="h-3 w-3" /> Refresh Logs
        </Button>
      </CardHeader>
      <CardContent className="p-0 max-h-[500px] overflow-y-auto">
        {/* Protected Table from side overflows */}
        <div className="overflow-x-auto w-full block scrollbar-thin">
          <Table className="min-w-[650px] w-full">
            <TableHeader className="bg-slate-100/50 sticky top-0">
              <TableRow>
                <TableHead className="w-44 font-bold text-xs">Timestamp</TableHead>
                <TableHead className="w-52 font-bold text-xs">Triggered By</TableHead>
                <TableHead className="w-48 font-bold text-xs">Action Event</TableHead>
                <TableHead className="font-bold text-xs">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map(log => (
                <TableRow key={log.id} className="hover:bg-slate-50/50">
                  <TableCell className="font-mono text-xs text-slate-500 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </TableCell>
                  <TableCell className="font-extrabold text-slate-800 dark:text-slate-100 text-xs">
                    {log.userFullName}
                  </TableCell>
                  <TableCell>
                    <Badge className="bg-slate-100 border-none text-slate-700 hover:bg-slate-100 font-mono font-bold text-[10px] py-0.5 px-1.5 whitespace-nowrap">
                      {log.action}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-slate-600 leading-relaxed font-medium min-w-[250px]">
                    {log.details}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};