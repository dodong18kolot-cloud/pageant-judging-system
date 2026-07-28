"use client";

import React, { useState, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Contestant } from '@/utils/db';
import { isSupabaseConfigured, supabase } from '@/utils/sync';
import { showSuccess, showError } from '@/utils/toast';
import { Plus, Trash2, Pencil, Search, Upload, Loader2, Image as ImageIcon } from 'lucide-react';

interface ContestantsTabProps {
  contestants: Contestant[];
  onAddContestant: (contestant: { number: number; name: string; age: number; municipality: string; photo: string }) => void;
  onEditContestant: (id: string, contestant: { number: number; name: string; age: number; municipality: string; photo: string }) => void;
  onToggleContestant: (id: string, active: boolean) => void;
  onDeleteContestant: (id: string) => void;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const ContestantsTab = ({
  contestants,
  onAddContestant,
  onEditContestant,
  onToggleContestant,
  onDeleteContestant,
}: ContestantsTabProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  
  // State for Add Contestant Form
  const [newContestant, setNewContestant] = useState({ number: 0, name: '', age: 18, municipality: '', photo: '' });
  const [newPhotoFile, setNewPhotoFile] = useState<File | null>(null);
  const [newPhotoPreview, setNewPhotoPreview] = useState<string>('');
  const addFileInputRef = useRef<HTMLInputElement>(null);

  // State for Edit Contestant Form
  const [editingContestant, setEditingContestant] = useState<{ id: string; number: number; name: string; age: number; municipality: string; photo: string } | null>(null);
  const [editPhotoFile, setEditPhotoFile] = useState<File | null>(null);
  const [editPhotoPreview, setEditPhotoPreview] = useState<string>('');
  const editFileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadToSupabase = async (file: File): Promise<string> => {
    if (!isSupabaseConfigured) {
      console.warn("[Storage] Supabase is not configured. Falling back to default URL placeholder.");
      return URL.createObjectURL(file);
    }

    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `contestants/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('contestant-photos')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data: urlData } = supabase.storage
      .from('contestant-photos')
      .getPublicUrl(fileName);

    return urlData.publicUrl;
  };

  const validateAndSetFile = (
    file: File | null, 
    setFileState: (file: File | null) => void, 
    setPreviewState: (url: string) => void
  ) => {
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      showError("Unsupported file type! Please choose a JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      showError("File is too large! Maximum limit is 5MB.");
      return;
    }

    setFileState(file);
    setPreviewState(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);

    try {
      let photoUrl = newContestant.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400';
      
      if (newPhotoFile) {
        photoUrl = await handleUploadToSupabase(newPhotoFile);
      }

      onAddContestant({
        ...newContestant,
        photo: photoUrl
      });

      setNewContestant({ number: 0, name: '', age: 18, municipality: '', photo: '' });
      setNewPhotoFile(null);
      setNewPhotoPreview('');
      if (addFileInputRef.current) addFileInputRef.current.value = '';
      setIsOpen(false);
    } catch (error: any) {
      console.error("[Storage Upload Error]", error);
      showError(`Photo Upload failed: ${error.message || 'Check Supabase bucket settings.'}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleEditClick = (c: Contestant) => {
    setEditingContestant({
      id: c.id,
      number: c.number,
      name: c.name,
      age: c.age,
      municipality: c.municipality,
      photo: c.photo
    });
    setEditPhotoFile(null);
    setEditPhotoPreview(c.photo);
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingContestant) return;
    setIsUploading(true);

    try {
      let photoUrl = editingContestant.photo;

      if (editPhotoFile) {
        photoUrl = await handleUploadToSupabase(editPhotoFile);
      }

      onEditContestant(editingContestant.id, {
        ...editingContestant,
        photo: photoUrl
      });

      setEditPhotoFile(null);
      setEditPhotoPreview('');
      if (editFileInputRef.current) editFileInputRef.current.value = '';
      setIsEditOpen(false);
      setEditingContestant(null);
    } catch (error: any) {
      console.error("[Storage Upload Error]", error);
      showError(`Photo Upload failed: ${error.message || 'Check Supabase bucket settings.'}`);
    } finally {
      setIsUploading(false);
    }
  };

  const filteredContestants = contestants.filter(c => {
    const text = searchTerm.toLowerCase();
    return (
      c.name.toLowerCase().includes(text) ||
      c.municipality.toLowerCase().includes(text) ||
      c.number.toString().includes(text)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Contestant Registry</h3>
          <p className="text-muted-foreground text-xs">Registered profiles, active status flags, and department assignments.</p>
        </div>

        <Dialog open={isOpen} onOpenChange={(open) => {
          if (!isUploading) {
            setIsOpen(open);
            if (!open) {
              setNewPhotoPreview('');
              setNewPhotoFile(null);
            }
          }
        }}>
          <DialogTrigger asChild>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold gap-1.5 self-stretch sm:self-auto h-11 sm:h-10 text-xs sm:text-sm justify-center">
              <Plus className="h-4 w-4" /> Add Candidate
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[92vw] max-w-md rounded-xl max-h-[90vh] overflow-y-auto p-5 sm:p-6">
            <DialogHeader>
              <DialogTitle className="text-base sm:text-lg">Add New Pageant Candidate</DialogTitle>
              <DialogDescription className="text-xs">Create contestant profile inside the registry database.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="candidateNumber" className="text-xs sm:text-sm">Candidate Number</Label>
                  <Input 
                    id="candidateNumber" 
                    type="number" 
                    placeholder="1"
                    required 
                    value={newContestant.number || ''}
                    onChange={(e) => setNewContestant({...newContestant, number: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="candidateAge" className="text-xs sm:text-sm">Age</Label>
                  <Input 
                    id="candidateAge" 
                    type="number" 
                    placeholder="22"
                    required 
                    value={newContestant.age || ''}
                    onChange={(e) => setNewContestant({...newContestant, age: Number(e.target.value)})}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="candidateName" className="text-xs sm:text-sm">Full Name</Label>
                <Input 
                  id="candidateName" 
                  placeholder="Cassandra Sterling" 
                  required 
                  value={newContestant.name}
                  onChange={(e) => setNewContestant({...newContestant, name: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="candidateMunicipality" className="text-xs sm:text-sm">Department</Label>
                <Input 
                  id="candidateMunicipality" 
                  placeholder="Marketing & PR / HR" 
                  required 
                  value={newContestant.municipality}
                  onChange={(e) => setNewContestant({...newContestant, municipality: e.target.value})}
                />
              </div>
              
              <div className="space-y-2 pt-2 border-t border-dashed">
                <Label className="font-bold flex items-center gap-1.5 text-xs sm:text-sm">
                  <Upload className="h-4 w-4 text-indigo-600 shrink-0" /> Contestant Photo Upload
                </Label>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-full">
                    <Input
                      ref={addFileInputRef}
                      type="file"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={(e) => validateAndSetFile(e.target.files ? e.target.files[0] : null, setNewPhotoFile, setNewPhotoPreview)}
                      disabled={isUploading}
                      className="cursor-pointer file:text-indigo-700 file:font-semibold text-xs h-10"
                    />
                    <p className="text-[10px] text-muted-foreground mt-1">Accepts JPG, PNG, WEBP files up to 5MB.</p>
                  </div>
                  <div className="flex justify-center shrink-0">
                    {newPhotoPreview ? (
                      <div className="relative w-14 h-14 rounded-full border border-slate-300 overflow-hidden shadow-sm">
                        <img src={newPhotoPreview} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-full border border-slate-200 border-dashed bg-slate-50 flex flex-col items-center justify-center text-slate-400">
                        <ImageIcon className="h-5 w-5 stroke-[1.5]" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-1 pt-1">
                <Label htmlFor="candidatePhoto" className="text-slate-500 font-medium text-xs">Or Use Profile Image URL</Label>
                <Input 
                  id="candidatePhoto" 
                  placeholder="https://..." 
                  value={newContestant.photo}
                  onChange={(e) => setNewContestant({...newContestant, photo: e.target.value})}
                  disabled={!!newPhotoFile}
                  className="text-xs"
                />
              </div>

              <DialogFooter className="pt-2 flex flex-row justify-end space-x-2">
                <Button type="button" variant="ghost" onClick={() => setIsOpen(false)} disabled={isUploading} className="text-xs sm:text-sm h-10 px-3">Cancel</Button>
                <Button type="submit" disabled={isUploading} className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold gap-1.5 text-xs sm:text-sm h-10 px-4">
                  {isUploading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading...
                    </>
                  ) : (
                    "Save Candidate"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search by candidate name, number, or department..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9 bg-white border-slate-200 dark:border-slate-800 h-10 text-xs sm:text-sm"
        />
      </div>

      <Card className="shadow-md overflow-hidden">
        {/* Table protected from clipping on small displays using a scrollable container */}
        <div className="overflow-x-auto w-full block scrollbar-thin">
          <Table className="min-w-[650px] w-full">
            <TableHeader>
              <TableRow>
                <TableHead className="w-16 text-center text-xs">No.</TableHead>
                <TableHead className="w-20 text-xs">Photo</TableHead>
                <TableHead className="text-xs">Full Name</TableHead>
                <TableHead className="text-xs">Department</TableHead>
                <TableHead className="text-center w-24 text-xs">Age</TableHead>
                <TableHead className="text-center w-28 text-xs">Active Status</TableHead>
                <TableHead className="text-right w-32 text-xs">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredContestants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-slate-500 text-xs sm:text-sm">No contestants found matching search filters.</TableCell>
                </TableRow>
              ) : (
                filteredContestants.map(c => (
                  <TableRow key={c.id}>
                    <TableCell className="text-center font-black text-indigo-600 text-xs sm:text-sm">#{c.number}</TableCell>
                    <TableCell>
                      <img src={c.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'} alt={c.name} className="w-10 h-10 object-cover rounded-full border border-slate-300" />
                    </TableCell>
                    <TableCell className="font-extrabold text-slate-800 dark:text-slate-100 text-xs sm:text-sm">{c.name}</TableCell>
                    <TableCell className="font-medium text-slate-600 text-xs sm:text-sm">{c.municipality}</TableCell>
                    <TableCell className="text-center font-semibold text-xs sm:text-sm">{c.age}</TableCell>
                    <TableCell className="text-center">
                      <Switch 
                        checked={c.isActive} 
                        onCheckedChange={(checked) => onToggleContestant(c.id, checked)}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleEditClick(c)}
                          className="text-slate-500 hover:text-indigo-600 hover:bg-slate-100 h-8 w-8"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => onDeleteContestant(c.id)}
                          className="text-red-500 hover:bg-red-50 hover:text-red-700 h-8 w-8"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog open={isEditOpen} onOpenChange={(open) => {
        if (!isUploading) {
          setIsEditOpen(open);
          if (!open) {
            setEditPhotoPreview('');
            setEditPhotoFile(null);
          }
        }
      }}>
        <DialogContent className="w-[92vw] max-w-md rounded-xl max-h-[90vh] overflow-y-auto p-5 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg">Edit Candidate Profile</DialogTitle>
            <DialogDescription className="text-xs">Modify demographic data or photo paths for this candidate.</DialogDescription>
          </DialogHeader>
          {editingContestant && (
            <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="editCandidateNumber" className="text-xs sm:text-sm">Candidate Number</Label>
                  <Input 
                    id="editCandidateNumber" 
                    type="number" 
                    required 
                    value={editingContestant.number}
                    onChange={(e) => setEditingContestant({...editingContestant, number: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="editCandidateAge" className="text-xs sm:text-sm">Age</Label>
                  <Input 
                    id="editCandidateAge" 
                    type="number" 
                    required 
                    value={editingContestant.age}
                    onChange={(e) => setEditingContestant({...editingContestant, age: Number(e.target.value)})}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="editCandidateName" className="text-xs sm:text-sm">Full Name</Label>
                <Input 
                  id="editCandidateName" 
                  required 
                  value={editingContestant.name}
                  onChange={(e) => setEditingContestant({...editingContestant, name: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="editCandidateMunicipality" className="text-xs sm:text-sm">Department</Label>
                <Input 
                  id="editCandidateMunicipality" 
                  required 
                  value={editingContestant.municipality}
                  onChange={(e) => setEditingContestant({...editingContestant, municipality: e.target.value})}
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-dashed">
                <Label className="font-bold flex items-center gap-1.5 text-xs sm:text-sm">
                  <Upload className="h-4 w-4 text-indigo-600 shrink-0" /> Update Contestant Photo
                </Label>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-full">
                    <Input
                      ref={editFileInputRef}
                      type="file"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={(e) => validateAndSetFile(e.target.files ? e.target.files[0] : null, setEditPhotoFile, setEditPhotoPreview)}
                      disabled={isUploading}
                      className="cursor-pointer file:text-indigo-700 file:font-semibold text-xs h-10"
                    />
                    <p className="text-[10px] text-muted-foreground mt-1">Accepts JPG, PNG, WEBP files up to 5MB.</p>
                  </div>
                  <div className="flex justify-center shrink-0">
                    {editPhotoPreview ? (
                      <div className="relative w-14 h-14 rounded-full border border-slate-300 overflow-hidden shadow-sm">
                        <img src={editPhotoPreview} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-full border border-slate-200 border-dashed bg-slate-50 flex flex-col items-center justify-center text-slate-400">
                        <ImageIcon className="h-5 w-5 stroke-[1.5]" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-1 pt-1">
                <Label htmlFor="editCandidatePhoto" className="text-slate-500 font-medium text-xs">Or Use Profile Image URL</Label>
                <Input 
                  id="editCandidatePhoto" 
                  value={editingContestant.photo}
                  onChange={(e) => setEditingContestant({...editingContestant, photo: e.target.value})}
                  disabled={!!editPhotoFile}
                  className="text-xs"
                />
              </div>

              <DialogFooter className="pt-2 flex flex-row justify-end space-x-2">
                <Button type="button" variant="ghost" onClick={() => setIsEditOpen(false)} disabled={isUploading} className="text-xs sm:text-sm h-10 px-3">Cancel</Button>
                <Button type="submit" disabled={isUploading} className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold gap-1.5 text-xs sm:text-sm h-10 px-4">
                  {isUploading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};