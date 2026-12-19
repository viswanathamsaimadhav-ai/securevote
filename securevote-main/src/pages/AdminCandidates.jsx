import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Pencil, Trash2, User, ArrowLeft, Loader2, 
  GripVertical, Award
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';
import SecurityBadge from '@/components/voting/SecurityBadge';

export default function AdminCandidates() {
  const urlParams = new URLSearchParams(window.location.hash.includes('?') ? window.location.hash.split('?').slice(1).join('?') : window.location.search);
  const electionId = urlParams.get('election_id');

  const [showForm, setShowForm] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    party: '',
    bio: '',
    image_url: ''
  });

  const queryClient = useQueryClient();

  const { data: election } = useQuery({
    queryKey: ['election', electionId],
    queryFn: async () => {
      const elections = await base44.entities.Election.filter({ id: electionId });
      return elections[0];
    },
    enabled: !!electionId
  });

  const { data: candidates = [], isLoading } = useQuery({
    queryKey: ['candidates', electionId],
    queryFn: () => base44.entities.Candidate.filter({ election_id: electionId }, 'position'),
    enabled: !!electionId
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Candidate.create({
      ...data,
      election_id: electionId,
      position: candidates.length
    }),
    onSuccess: () => {
      queryClient.invalidateQueries(['candidates', electionId]);
      resetForm();
      toast.success('Candidate added successfully');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Candidate.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['candidates', electionId]);
      resetForm();
      toast.success('Candidate updated successfully');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Candidate.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['candidates', electionId]);
      setDeleteConfirm(null);
      toast.success('Candidate removed successfully');
    }
  });

  const resetForm = () => {
    setShowForm(false);
    setEditingCandidate(null);
    setFormData({
      name: '',
      party: '',
      bio: '',
      image_url: ''
    });
  };

  const handleEdit = (candidate) => {
    setEditingCandidate(candidate);
    setFormData({
      name: candidate.name,
      party: candidate.party || '',
      bio: candidate.bio || '',
      image_url: candidate.image_url || ''
    });
    setShowForm(true);
  };

  const handleSubmit = () => {
    if (editingCandidate) {
      updateMutation.mutate({ id: editingCandidate.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  if (!electionId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center px-4">
        <div className="text-center">
          <User className="w-16 h-16 text-slate-700 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">No Election Selected</h2>
          <p className="text-slate-400 mb-6">Please select an election to manage candidates</p>
          <Link to={createPageUrl('AdminElections')}>
            <Button className="bg-blue-600 hover:bg-blue-500">
              Go to Elections
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 py-12">
        {/* Back button */}
        <Link to={createPageUrl('AdminElections')}>
          <Button variant="ghost" className="text-slate-400 hover:text-white hover:bg-slate-800 mb-8">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Elections
          </Button>
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <SecurityBadge type="shield" text="Manage Candidates" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">{election?.title}</h1>
            <p className="text-slate-400">Add and manage candidates for this election</p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Candidate
          </Button>
        </motion.div>

        {/* Candidates list */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        ) : candidates.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <User className="w-16 h-16 text-slate-700 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Candidates Yet</h3>
            <p className="text-slate-400 mb-6">Add candidates to this election</p>
            <Button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 hover:bg-blue-500"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Candidate
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {candidates.map((candidate, i) => (
                <motion.div
                  key={candidate.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-slate-800/30 border border-slate-700/50 rounded-xl backdrop-blur-sm p-5 hover:border-slate-600/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    {/* Avatar */}
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-600 flex items-center justify-center overflow-hidden shrink-0">
                      {candidate.image_url ? (
                        <img src={candidate.image_url} alt={candidate.name} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-7 h-7 text-slate-400" />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-white">{candidate.name}</h3>
                        {i === 0 && candidates.length > 1 && (candidate.vote_count || 0) > 0 && (
                          <Award className="w-4 h-4 text-amber-400" />
                        )}
                      </div>
                      {candidate.party && (
                        <p className="text-slate-400 text-sm">{candidate.party}</p>
                      )}
                      <p className="text-slate-500 text-sm mt-1">
                        {candidate.vote_count || 0} votes
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(candidate)}
                        className="text-slate-400 hover:text-white hover:bg-slate-800"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteConfirm(candidate)}
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={showForm} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingCandidate ? 'Edit Candidate' : 'Add Candidate'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="text-slate-300">Name *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Candidate name"
                className="mt-1.5 bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div>
              <Label className="text-slate-300">Party / Affiliation</Label>
              <Input
                value={formData.party}
                onChange={(e) => setFormData({ ...formData, party: e.target.value })}
                placeholder="Political party or affiliation"
                className="mt-1.5 bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div>
              <Label className="text-slate-300">Biography</Label>
              <Textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Brief biography..."
                className="mt-1.5 bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div>
              <Label className="text-slate-300">Photo URL</Label>
              <Input
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                placeholder="https://..."
                className="mt-1.5 bg-slate-800 border-slate-700 text-white"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetForm} className="border-slate-700 text-slate-300">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!formData.name}
              className="bg-blue-600 hover:bg-blue-500"
            >
              {editingCandidate ? 'Save Changes' : 'Add Candidate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <AlertDialogContent className="bg-slate-900 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Remove Candidate?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              This will remove "{deleteConfirm?.name}" from the election. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-slate-700 text-slate-300 hover:bg-slate-800">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate(deleteConfirm.id)}
              className="bg-red-600 hover:bg-red-500"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}