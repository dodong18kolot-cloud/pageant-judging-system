"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { User, Contestant, Criteria, Score, Submission } from '@/utils/db';
import { Trophy, Printer, Award, Medal, Crown, ShieldAlert } from 'lucide-react';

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
            const max = cr.maxScore || 100;
            
            // Normalize score to 100
            const scoreNormalized = (scoreVal / max) * 100;
            judgeWeightedSum += scoreNormalized * (cr.percentage / 100);

            if (cr.id === primaryCriteria.id) {
              primaryCriteriaSum += scoreNormalized;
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
  
  // Determine if any scores have been submitted yet.
  const hasScores = list.some(item => item.submittedCount > 0);

  const champion = hasScores ? list[0] : null;
  const runnerUp1 = hasScores ? list[1] : null;
  const runnerUp2 = hasScores ? list[2] : null;

  // Print function: Overall Leaderboard Standings
  const handlePrintFinalResults = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
      <html>
        <head>
          <title>CrownCast - Official Final Results Standing</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #333; }
            h1 { text-align: center; margin-bottom: 5px; }
            h3 { text-align: center; margin-top: 0; color: #666; font-weight: normal; }
            .date { text-align: center; font-size: 12px; color: #999; margin-bottom: 40px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #f5f5f5; font-weight: bold; }
            .rank { font-weight: bold; text-align: center; width: 60px; }
            .score { text-align: right; font-weight: bold; color: #4f46e5; }
            .tiebreaker { text-align: right; color: #555; }
            .podium-box { border: 2px solid #333; border-radius: 8px; padding: 15px; margin: 15px auto; max-width: 400px; text-align: center; }
            .podium-box.champ { background-color: #fef3c7; border-color: #d97706; }
          </style>
        </head>
        <body>
          <h1>OFFICIAL PAGEANT GRAND FINALS RESULTS</h1>
          <h3>CrownCast Tabulation Live Feed System</h3>
          <div class="date">Printed on: ${new Date().toLocaleString()}</div>

          ${!hasScores ? `
            <div style="text-align: center; padding: 40px; border: 1px dashed #ccc; border-radius: 8px; color: #777;">
              <h3>No scores have been finalized or submitted yet.</h3>
              <p>Certified rankings sheet will be available once the live scoring feed begins.</p>
            </div>
          ` : `
            ${champion ? `
              <div class="podium-box champ">
                <h2>👑 CHAMPION</h2>
                <h3>Candidate #${champion.contestant.number} - ${champion.contestant.name}</h3>
                <p>Department: ${champion.contestant.municipality}</p>
                <p><strong>Weighted Average: ${champion.averageWeightedScore}%</strong></p>
              </div>
            ` : ''}

            <table>
              <thead>
                <tr>
                  <th class="rank">Rank</th>
                  <th>No.</th>
                  <th>Candidate Name</th>
                  <th>Department</th>
                  <th style="text-align: right">Tiebreaker Score</th>
                  <th style="text-align: right">Weighted Average</th>
                </tr>
              </thead>
              <tbody>
                ${list.map((item, index) => `
                  <tr>
                    <td class="rank">${index + 1}</td>
                    <td>#${item.contestant.number}</td>
                    <td><strong>${item.contestant.name}</strong></td>
                    <td>${item.contestant.municipality}</td>
                    <td class="tiebreaker">${item.averagePrimaryScore}%</td>
                    <td class="score">${item.averageWeightedScore}%</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          `}
          <p style="margin-top: 50px; text-align: center; font-size: 12px; color: #999;">Certified Correct By: ___________________________ (Pageant Director)</p>
          <script>window.print();</script>
        </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  // Print function: Individual Judge breakdown matrix
  const handlePrintIndividualScores = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const activeJudges = judges.filter(j => j.isActive);
    const activeCriteria = criteria.filter(cr => cr.isActive);

    const html = `
      <html>
        <head>
          <title>CrownCast - Individual Judges Scoring Matrix Report</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #333; }
            h1 { text-align: center; margin-bottom: 5px; }
            h3 { text-align: center; margin-top: 0; color: #666; font-weight: normal; }
            .date { text-align: center; font-size: 12px; color: #999; margin-bottom: 40px; }
            .judge-section { margin-bottom: 40px; page-break-after: always; }
            .judge-title { font-size: 18px; font-weight: bold; border-bottom: 2px solid #4f46e5; padding-bottom: 5px; margin-bottom: 15px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; font-size: 13px; }
            th { background-color: #f9fafb; font-weight: bold; }
            .num-col { text-align: center; font-weight: bold; width: 60px; }
            .score-col { text-align: right; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>JUDGES TABULATION REPORT (INDIVIDUAL SCORE SHEETS)</h1>
          <h3>CrownCast Audit Security Trail</h3>
          <div class="date">Printed on: ${new Date().toLocaleString()}</div>

          ${activeJudges.map(judge => {
            return `
              <div class="judge-section">
                <div class="judge-title">Official Score Sheet: ${judge.fullName} (${judge.username})</div>
                <table>
                  <thead>
                    <tr>
                      <th class="num-col">No.</th>
                      <th>Candidate Name</th>
                      <th>Department</th>
                      ${activeCriteria.map(cr => `<th style="text-align: right">${cr.name} (${cr.percentage}%)</th>`).join('')}
                      <th style="text-align: right">Weighted Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${contestants.filter(c => c.isActive).map(c => {
                      let weightedSum = 0;
                      const scoresHTML = activeCriteria.map(cr => {
                        const scoreObj = scores.find(
                          s => s.judgeId === judge.id && s.contestantId === c.id && s.criteriaId === cr.id
                        );
                        const scoreVal = scoreObj ? scoreObj.score : 0;
                        const max = cr.maxScore || 100;
                        
                        // Normalize score to 100
                        const scoreNormalized = (scoreVal / max) * 100;
                        weightedSum += scoreNormalized * (cr.percentage / 100);

                        return `<td style="text-align: right">${scoreVal} / ${max}</td>`;
                      }).join('');

                      const isSubmitted = submissions.some(
                        s => s.judgeId === judge.id && s.contestantId === c.id && s.isFinal
                      );

                      return `
                        <tr>
                          <td class="num-col">#${c.number}</td>
                          <td><strong>${c.name}</strong></td>
                          <td>${c.municipality}</td>
                          ${scoresHTML}
                          <td class="score-col" style="color: ${isSubmitted ? '#10b981' : '#94a3b8'}">
                            ${isSubmitted ? `${weightedSum.toFixed(2)}%` : 'Not Submitted'}
                          </td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            `;
          }).join('')}
          <script>window.print();</script>
        </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      
      {/* Printable Report Panel - Responsive padding and buttons */}
      <Card className="shadow-md border border-slate-200">
        <CardContent className="p-4 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
          <div>
            <h4 className="font-bold text-sm text-slate-800">Print Certified Pageant Reports</h4>
            <p className="text-xs text-muted-foreground">Download or print results tables for physical signing and archival tracking.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            <Button 
              variant="outline" 
              onClick={handlePrintFinalResults} 
              className="gap-1.5 font-bold text-slate-700 h-10 text-xs sm:text-sm justify-center"
            >
              <Printer className="h-4 w-4" /> Print Final Standings
            </Button>
            <Button 
              variant="outline" 
              onClick={handlePrintIndividualScores} 
              className="gap-1.5 font-bold text-slate-700 h-10 text-xs sm:text-sm justify-center"
            >
              <Printer className="h-4 w-4" /> Print Individual Scoresheet
            </Button>
          </div>
        </CardContent>
      </Card>

      {!hasScores ? (
        <Card className="border border-slate-200 bg-slate-50/50 dark:bg-slate-900/40 p-8 sm:p-12 text-center flex flex-col items-center justify-center space-y-4">
          <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 rounded-full text-indigo-600 dark:text-indigo-400">
            <Trophy className="h-10 w-10 sm:h-12 sm:w-12 stroke-[1.5]" />
          </div>
          <div className="space-y-2 max-w-md">
            <h3 className="font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">Live Standings Not Started</h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              No judge has submitted finalized scores scorecard yet. Once the panel starts locking and submitting score sheets, the live standings leaderboard and champion podium results will appear here.
            </p>
          </div>
        </Card>
      ) : (
        <>
          {/* Podium Results Banner - flow layout beautifully */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            {/* Champion Card */}
            {champion && (
              <Card className="relative overflow-hidden bg-gradient-to-b from-amber-50 to-amber-100/30 border-2 border-amber-500 shadow-md transform hover:scale-102 transition-all">
                <div className="absolute top-0 right-0 bg-amber-500 text-slate-950 font-black px-4 py-1.5 rounded-bl-xl flex items-center gap-1 text-[10px] sm:text-xs">
                  <Crown className="h-3.5 w-3.5 text-slate-950" /> CHAMPION
                </div>
                <CardContent className="p-6 text-center space-y-4">
                  <div className="text-3xl sm:text-4xl">🥇</div>
                  <div className="space-y-1">
                    <span className="font-mono text-amber-700 font-bold text-xs sm:text-sm">CANDIDATE #{champion.contestant.number}</span>
                    <h3 className="font-black text-lg sm:text-xl text-amber-950 line-clamp-1">{champion.contestant.name}</h3>
                    <p className="text-xs text-slate-600 font-semibold">{champion.contestant.municipality}</p>
                  </div>
                  <div className="pt-2 border-t border-amber-200/50">
                    <span className="text-[10px] sm:text-xs text-muted-foreground block font-bold">Weighted Average</span>
                    <span className="text-xl sm:text-2xl font-black text-amber-700">{champion.averageWeightedScore}%</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 1st Runner Up Card */}
            {runnerUp1 && (
              <Card className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100/30 border-2 border-slate-300 shadow-md">
                <div className="absolute top-0 right-0 bg-slate-300 text-slate-950 font-black px-4 py-1.5 rounded-bl-xl text-[10px] sm:text-xs">
                  1st RUNNER-UP
                </div>
                <CardContent className="p-6 text-center space-y-4">
                  <div className="text-3xl sm:text-4xl">🥈</div>
                  <div className="space-y-1">
                    <span className="font-mono text-slate-700 font-bold text-xs sm:text-sm">CANDIDATE #{runnerUp1.contestant.number}</span>
                    <h3 className="font-black text-lg sm:text-xl text-slate-950 line-clamp-1">{runnerUp1.contestant.name}</h3>
                    <p className="text-xs text-slate-600 font-semibold">{runnerUp1.contestant.municipality}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-200/50">
                    <span className="text-[10px] sm:text-xs text-muted-foreground block font-bold">Weighted Average</span>
                    <span className="text-xl sm:text-2xl font-black text-slate-600">{runnerUp1.averageWeightedScore}%</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 2nd Runner Up Card */}
            {runnerUp2 && (
              <Card className="relative overflow-hidden bg-gradient-to-b from-amber-50/20 to-amber-100/10 border-2 border-amber-700/30 shadow-md">
                <div className="absolute top-0 right-0 bg-amber-700/20 text-amber-950 font-black px-4 py-1.5 rounded-bl-xl text-[10px] sm:text-xs">
                  2nd RUNNER-UP
                </div>
                <CardContent className="p-6 text-center space-y-4">
                  <div className="text-3xl sm:text-4xl">🥉</div>
                  <div className="space-y-1">
                    <span className="font-mono text-amber-800 font-bold text-xs sm:text-sm">CANDIDATE #{runnerUp2.contestant.number}</span>
                    <h3 className="font-black text-lg sm:text-xl text-slate-950 line-clamp-1">{runnerUp2.contestant.name}</h3>
                    <p className="text-xs text-slate-600 font-semibold">{runnerUp2.contestant.municipality}</p>
                  </div>
                  <div className="pt-2 border-t border-amber-200/50">
                    <span className="text-[10px] sm:text-xs text-muted-foreground block font-bold">Weighted Average</span>
                    <span className="text-xl sm:text-2xl font-black text-amber-800">{runnerUp2.averageWeightedScore}%</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Table Rankings */}
            <div className="lg:col-span-8 space-y-6">
              <Card className="shadow-lg border-2 border-indigo-500/20 overflow-hidden">
                <CardHeader className="bg-indigo-50 dark:bg-slate-950/40 border-b p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                    <div>
                      <CardTitle className="text-base sm:text-xl flex items-center gap-2 text-slate-900 dark:text-slate-100">
                        <Trophy className="h-5 w-5 text-amber-500 shrink-0" /> Pageant Live Leaderboard Rankings
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Averages computed dynamically in real-time. Ties broken by the chosen primary criteria.
                      </CardDescription>
                    </div>
                    <Badge className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1 px-2.5 self-start sm:self-auto text-xs whitespace-nowrap">
                      Tiebreaker Active
                    </Badge>
                  </div>
                </CardHeader>
                <div className="overflow-x-auto w-full block scrollbar-thin">
                  <Table className="min-w-[650px] w-full">
                    <TableHeader className="bg-slate-100/70">
                      <TableRow>
                        <TableHead className="w-16 text-center font-bold text-xs">Rank</TableHead>
                        <TableHead className="font-bold text-xs">Candidate</TableHead>
                        <TableHead className="font-bold text-xs">Department</TableHead>
                        <TableHead className="text-center font-bold text-xs">Judges In</TableHead>
                        <TableHead className="text-right font-bold text-amber-600 text-xs">Tiebreaker Score</TableHead>
                        <TableHead className="text-right font-bold text-indigo-600 text-xs">Weighted Average</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {list.map((item, index) => {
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
                                <span className="font-mono text-slate-500 text-xs">{index + 1}</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <span className="font-black text-xs sm:text-sm text-indigo-600">#{item.contestant.number}</span>
                                <span className="font-extrabold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">{item.contestant.name}</span>
                              </div>
                            </TableCell>
                            <TableCell className="font-medium text-slate-600 text-xs sm:text-sm">{item.contestant.municipality}</TableCell>
                            <TableCell className="text-center">
                              <Badge variant="secondary" className="font-mono text-[10px] sm:text-xs">
                                {item.submittedCount} / {judges.filter(j => j.isActive).length}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-semibold text-slate-600 text-xs sm:text-sm">
                              {item.averagePrimaryScore.toFixed(2)}%
                            </TableCell>
                            <TableCell className="text-right font-black text-indigo-600 text-sm sm:text-base">
                              {item.averageWeightedScore.toFixed(2)}%
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            </div>

            {/* Judges Matrix Status Panel */}
            <div className="lg:col-span-4 space-y-6">
              <Card className="shadow-lg">
                <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b p-4">
                  <CardTitle className="text-sm sm:text-base">Real-time Matrix Status</CardTitle>
                  <CardDescription className="text-xs">Overview of judges submission logs and progress ratios.</CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  {judges.map(judge => {
                    const totalC = contestants.filter(c => c.isActive).length;
                    const judgeSubs = submissions.filter(s => s.judgeId === judge.id && s.isFinal).length;
                    const percent = totalC > 0 ? Math.round((judgeSubs / totalC) * 100) : 0;

                    return (
                      <div key={judge.id} className="space-y-2 border-b pb-3 last:border-none last:pb-0">
                        <div className="flex justify-between text-xs sm:text-sm gap-2">
                          <span className="font-bold text-slate-800 dark:text-slate-100 line-clamp-1">{judge.fullName}</span>
                          <span className="font-semibold text-indigo-600 font-mono shrink-0">{judgeSubs}/{totalC} ({percent}%)</span>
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
        </>
      )}
    </div>
  );
};