"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Criteria } from '@/utils/db';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Pencil, Plus, Trash2, Scale } from 'lucide-react';

interface CriteriaTabProps {
  criteria: Criteria[];
  onWeightChange: (id: string, value: string) => void;
  onUpdateCriteriaName: (id: string, newName: string, maxScore: number) => void;
  onAddCriteria: (name: string, percentage: number, maxScore: number) => void;
  onDeleteCriteria: (id: string) => void;
  onSaveWeights: () => void;
  onSetPrimaryCriteria: (id: string) => void;
}

export const CriteriaTab = ({
  criteria,
  onWeightChange,
  onUpdateCriteriaName,
  onAddCriteria,
  onDeleteCriteria,
  onSaveWeights,
  onSetPrimaryCriteria,
}: CriteriaTabProps) => {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newCriteriaName, setNewCriteriaName] = useState('');
  const [newCriteriaWeight, setNewCriteriaWeight] = useState(25);
  const [newCriteriaMax, setNewCriteriaMax] = useState(100);

  const [editingCriteria, setEditingCriteria] = useState<Criteria | null>(null);
  const [editName, setEditName] = useState('');
  const [editMaxScore, setEditMaxScore] = useState(100);

  const total = criteria.reduce((sum, cr) => sum + cr.percentage, 0);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCriteriaName.trim()) return;
    onAddCriteria(newCriteriaName.trim(), Number(newCriteriaWeight), Number(newCriteriaMax));
    setNewCriteriaName('');
    setNewCriteriaWeight(25);
    setNewCriteriaMax(100);
    setIsAddOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCriteria || !editName.trim()) return;
    onUpdateCriteriaName(editingCriteria.id, editName.trim(), Number(editMaxScore));
    setEditingCriteria(null);
    setEditName('');
  };

  return (
    <Card className="shadow-lg border border-slate-200 dark:border-slate-800">
      <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 sm:p-6">
        <div className="space-y-1">
          <CardTitle className="text-base sm:text-lg text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Scale className="h-4.5 w-4.5 text-indigo-600 shrink-0" /> Formulas & Weights Configuration
          </CardTitle>
          <CardDescription className="text-xs">
            Assign weights to judging criteria. The total sum of weights MUST exactly equal 100%.
          </CardDescription>
        </div>

        {/* Add Criteria Button & Dialog */}
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold gap-1.5 shadow h-11 sm:h-9 w-full sm:w-auto justify-center text-xs sm:text-sm">
              <Plus className="h-4 w-4" /> Add Criteria
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[92vw] max-w-[425px] rounded-xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-base sm:text-lg font-bold">Add New Judging Criteria</DialogTitle>
              <DialogDescription className="text-xs">
                Define a new rubric category for judges to evaluate contestants.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddSubmit} className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label htmlFor="new-name" className="font-bold text-xs sm:text-sm">Criteria Label</Label>
                <Input
                  id="new-name"
                  placeholder="e.g. Communication Skills"
                  value={newCriteriaName}
                  onChange={(e) => setNewCriteriaName(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="new-weight" className="font-bold text-xs sm:text-sm">Weight (%)</Label>
                  <Input
                    id="new-weight"
                    type="number"
                    min="0"
                    max="100"
                    value={newCriteriaWeight}
                    onChange={(e) => setNewCriteriaWeight(Number(e.target.value))}
                    required
                    className="text-indigo-600 font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-max" className="font-bold text-xs sm:text-sm">Maximum Score</Label>
                  <Input
                    id="new-max"
                    type="number"
                    min="1"
                    max="1000"
                    value={newCriteriaMax}
                    onChange={(e) => setNewCriteriaMax(Number(e.target.value))}
                    required
                    className="text-indigo-600 font-bold"
                  />
                </div>
              </div>
              <DialogFooter className="pt-4 border-t flex flex-row justify-end space-x-2">
                <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)} className="font-bold text-xs sm:text-sm h-10 px-3">
                  Cancel
                </Button>
                <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs sm:text-sm h-10 px-4">
                  Add Category
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      
      <CardContent className="p-4 sm:p-6 space-y-6">
        <div className="space-y-4">
          {criteria.map((cr) => (
            <div key={cr.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 transition-all">
              <div className="space-y-1.5 flex-1 w-full">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-slate-800 dark:text-slate-100 text-sm sm:text-base">{cr.name}</span>
                  
                  {/* Edit Label/Name Trigger */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setEditingCriteria(cr);
                      setEditName(cr.name);
                      setEditMaxScore(cr.maxScore || 100);
                    }}
                    className="h-7 w-7 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 shrink-0"
                    title="Edit category details"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                </div>
                
                <div className="flex items-center gap-2 flex-wrap pt-0.5">
                  <Badge variant="outline" className="font-semibold text-slate-500 text-[10px] border-slate-300">
                    Max: {cr.maxScore || 100} pts
                  </Badge>
                  {cr.isPrimary ? (
                    <Badge className="bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-none font-semibold text-[10px] py-0.5">
                      Primary Tiebreaker
                    </Badge>
                  ) : (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => onSetPrimaryCriteria(cr.id)}
                      className="h-5 text-[10px] text-indigo-600 dark:text-indigo-400 p-0 hover:bg-transparent hover:underline font-semibold"
                    >
                      Make Tiebreaker
                    </Button>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-slate-200">
                <div className="flex items-center gap-2">
                  <Input 
                    type="number" 
                    value={cr.percentage} 
                    onChange={(e) => onWeightChange(cr.id, e.target.value)}
                    className="w-16 h-9 text-right font-bold text-indigo-600 dark:text-indigo-400 text-xs sm:text-sm"
                  />
                  <span className="font-bold text-xs sm:text-sm text-slate-500">%</span>
                </div>

                {/* Delete Button */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDeleteCriteria(cr.id)}
                  disabled={criteria.length <= 1}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 h-9 w-9 shrink-0"
                  title="Remove criteria"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Edit Criteria Label Dialog */}
        <Dialog open={editingCriteria !== null} onOpenChange={(open) => !open && setEditingCriteria(null)}>
          <DialogContent className="w-[92vw] max-w-[425px] rounded-xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-base sm:text-lg font-bold">Edit Judging Criteria</DialogTitle>
              <DialogDescription className="text-xs">
                Provide a new label or configure maximum point constraints for this scoring metric.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label htmlFor="edit-name" className="font-bold text-xs sm:text-sm">Criteria Label Name</Label>
                <Input
                  id="edit-name"
                  placeholder="e.g. Stage Presence & Elegance"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-max" className="font-bold text-xs sm:text-sm">Maximum Score</Label>
                <Input
                  id="edit-max"
                  type="number"
                  min="1"
                  max="1000"
                  value={editMaxScore}
                  onChange={(e) => setEditMaxScore(Number(e.target.value))}
                  required
                />
              </div>
              <DialogFooter className="pt-4 border-t flex flex-row justify-end space-x-2">
                <Button type="button" variant="ghost" onClick={() => setEditingCriteria(null)} className="font-bold text-xs sm:text-sm h-10 px-3">
                  Cancel
                </Button>
                <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs sm:text-sm h-10 px-4">
                  Save Changes
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
          <div className="text-center sm:text-left">
            <span className="text-xs sm:text-sm font-semibold text-slate-600">Total Weight Sum: </span>
            <span className={`font-black text-lg sm:text-xl ${total === 100 ? 'text-emerald-600' : 'text-red-500'}`}>
              {total}%
            </span>
            <span className="text-[10px] sm:text-xs text-muted-foreground block mt-0.5">Required sum of active weights is exactly 100%</span>
          </div>
          
          <Button onClick={onSaveWeights} className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-6 h-11 w-full sm:w-auto shadow-md rounded-lg text-xs sm:text-sm">
            Save Weights Configuration
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};