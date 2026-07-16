"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { User, Contestant, Criteria, Score, Submission } from '@/utils/db';
import { Trophy, BarChart, Presentation } from 'lucide-react';
import { ResponsiveContainer, BarChart as RechartsBarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

interface RankingsTabProps {
  contestants: Contestant[];
  criteria: Criteria[];
  judges: User[];
  scores: Score[];
  submissions: Submission[];
}

export const RankingsTab = ({
  contestants,
  criteria,
  judges,
  scores,
  submissions,
}: RankingsTabProps) => {
  const calculateRankings = () => {
    const activeContestants = contestants.filter(c => c.isActive);
    const activeCriteria = criteria.filter(cr => cr.isActive);
    const activeJudges = judges.filter(j => j.isActive);

    if (activeContestants.length === 0 || activeCriteria.length === 0 || activeJudges.length === 0) {
      return [];
    }

    const primaryCriteria = activeCriteria.find(cr => cr.isPrimary) || activeCriteria[0];

    const results = activeContestants.map(contestant => {
      let grandWeightedTotal = 0;
      let primaryCriteriaSum = 0;
      let totalSubmittedJudgesCount = 0;

      activeJudges.forEach(judge => {
        const isSubmitted = submissions.some(
          s => s.judgeId === judge.id && s.contestantId === contestant.id && s.isFinal
        );

        if (isSubmitted) {
          totalSubmittedJudgesCount++;
          let judgeWeightedSum = 0;
          activeCriteria.forEach(cr => {
            const scoreObj = scores.find(
              s => s.judgeId === judge.id && s.contestantId === contestant.id && s.criteriaId === cr.id
            );
            const scoreVal = scoreObj ? scoreObj.score : 0;
            judgeWeightedSum += scoreVal * (cr.percentage / 100);

            if (cr.id === primaryCriteria.id) {
              primaryCriteriaSum += scoreVal;
            }
          });

          grandWeightedTotal += judgeWeightedSum;
        }
      });

      const averageWeightedScore = totalSubmittedJudgesCount > 0 
        ? grandWeightedTotal / totalSubmittedJudgesCount 
        : 0;
      
      const averagePrimaryScore = totalSubmittedJudgesCount > 0
        ? primaryCriteriaSum / totalSubmittedJudgesCount
        : 0;

      return {
        contestant,
        averageWeightedScore: parseFloat(averageWeightedScore.toFixed(3)),
        averagePrimaryScore: parseFloat(averagePrimaryScore.toFixed(3)),
        submittedCount: totalSubmittedJudgesCount
      };
    });

    return results.sort((a, b) => {
      if (b.averageWeightedScore !== a.averageWeightedScore) {
        return b.averageWeightedScore - a.averageWeightedScore;
      }
      return b.averagePrimaryScore - a.averagePrimaryScore;
    });
  };

  const list = calculateRankings();

  // Prepare data format specifically for Recharts Bar Chart
  const chartData = list.map(item => ({
    name: `#${item.contestant.number} ${item.contestant.name.split(' ')[0]}`,
    score: item.averageWeightedScore,
    fullName: item.contestant.name
  }));

  // Palette of beautiful rich purple-indigo colors for bars
  const colors = [
    '#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff',
    '#4f46e5', '#4338ca', '#3730a3', '#312e81', '#1e1b4b'
  ];

  return (
    <div className="space-y-6">
      {/* Top Graphic Interactive Analytics Panel */}
      {list.length > 0 && (
        <Card className="shadow-lg border-2 border-indigo-500/10 overflow-hidden">
          <CardHeader className="bg-indigo-950 text-white flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart className="h-5 w-5 text-indigo-400" /> Dynamic Score Analytics Visualizer
              </CardTitle>
              <CardDescription className="text-indigo-200">
                Real-time chart display comparing candidates average weighted percentages.
              </CardDescription>
            </div>
            <Presentation className="h-5 w-5 text-indigo-300 hidden sm:block animate-bounce" />
          </CardHeader>
          <CardContent className="pt-6 bg-slate-950">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsBarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <XAxis 
                    dataKey="name" 
                    stroke="#94a3b8" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#94a3b8" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                    domain={[0, 100]}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                    labelStyle={{ color: '#f8fafc', fontWeight: 'bold' }}
                    itemStyle={{ color: '#818cf8' }}
                  />
                  <Bar dataKey="score" radius={[6, 6, 0, 0]} maxBarSize={45}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                  </Bar>
                </RechartsBarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Table Rankings */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="shadow-lg border-2 border-indigo-500/20">
            <CardHeader className="bg-indigo-50 dark:bg-slate-950/40 border-b">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-xl flex items-center gap-2 text-slate-900 dark:text-slate-100">
                    <Trophy className="h-5 w-5 text-amber-500" /> Pageant Live Leaderboard Rankings
                  </CardTitle>
                  <CardDescription>
                    Averages computed dynamically in real-time. Ties broken by the chosen primary criteria.
                  </CardDescription>
                </div>
                <Badge className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1 px-2.5">
                  Tiebreaker Model Active
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-100/70">
                  <TableRow>
                    <TableHead className="w-16 text-center font-bold">Rank</TableHead>
                    <TableHead className="font-bold">Candidate</TableHead>
                    <TableHead className="font-bold">Municipality</TableHead>
                    <TableHead className="text-center font-bold">Judges In</TableHead>
                    <TableHead className="text-right font-bold text-amber-600">Tiebreaker Score</TableHead>
                    <TableHead className="text-right font-bold text-indigo-600">Weighted Average</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {list.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No scoring submissions registered yet. Waiting for judges to submit locked scores.
                      </TableCell>
                    </TableRow>
                  ) : (
                    list.map((item, index) => {
                      const isTop3 = index < 3;
                      const rankColors = [
                        'bg-amber-400 text-slate-950 font-black border border-amber-300',
                        'bg-slate-300 text-slate-950 font-bold',
                        'bg-amber-700 text-white font-bold'
                      ];

                      return (
                        <TableRow key={item.contestant.id} className="hover:bg-slate-50/50">
                          <TableCell className="text-center">
                            {isTop3 ? (
                              <span className={`inline-flex items-center justify-center h-6 w-6 rounded-full text-xs ${rankColors[index]}`}>
                                {index + 1}
                              </span>
                            ) : (
                              <span className="font-mono text-slate-500">{index + 1}</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <span className="font-black text-sm text-indigo-600">#{item.contestant.number}</span>
                              <span className="font-extrabold text-slate-900 dark:text-slate-100">{item.contestant.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium text-slate-600">{item.contestant.municipality}</TableCell>
                          <TableCell className="text-center">
                            <Badge variant="secondary" className="font-mono">
                              {item.submittedCount} / {judges.filter(j => j.isActive).length}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-semibold text-slate-600">
                            {item.averagePrimaryScore}%
                          </TableCell>
                          <TableCell className="text-right font-black text-indigo-600 text-base">
                            {item.averageWeightedScore}%
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Judges Matrix Status Panel */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="shadow-lg">
            <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b">
              <CardTitle className="text-lg">Real-time Matrix Status</CardTitle>
              <CardDescription>Overview of judges submission logs and progress ratios.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              {judges.map(judge => {
                const totalC = contestants.filter(c => c.isActive).length;
                const judgeSubs = submissions.filter(s => s.judgeId === judge.id && s.isFinal).length;
                const percent = totalC > 0 ? Math.round((judgeSubs / totalC) * 100) : 0;

                return (
                  <div key={judge.id} className="space-y-1.5 border-b pb-3 last:border-none last:pb-0">
                    <div className="flex justify-between text-sm">
                      <span className="font-bold text-slate-800 dark:text-slate-100">{judge.fullName}</span>
                      <span className="font-semibold text-indigo-600 font-mono">{judgeSubs}/{totalC} ({percent}%)</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-500 ${
                          percent === 100 ? 'bg-emerald-500' : percent > 0 ? 'bg-indigo-600' : 'bg-slate-300'
                        }`} 
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};