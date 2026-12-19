import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Pencil, Trash2, Users, Calendar, X, 
  Vote, Shield, Settings, ChevronRight, Loader2, CheckSquare, Square 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';
import { format } from 'date-fns';
import SecurityBadge from '@/components/voting/SecurityBadge';

export default function AdminElections() {
  const [user, setUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingElection, setEditingElection] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [selectedElections, setSelectedElections] = useState([]);
  const [batchStatusValue, setBatchStatusValue] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    status: 'upcoming'
  });

  const queryClient = useQueryClient();

  useEffect(() => {
    const loadUser = async () => {
      const isAuth = await base44.auth.isAuthenticated();
      if (!isAuth) {
        base44.auth.redirectToLogin();
        return;
      }
      const me = await base44.auth.me();
      setUser(me);
    };
    loadUser();
  }, []);

  const { data: elections = [], isLoading } = useQuery({
    queryKey: ['elections'],
    queryFn: () => base44.entities.Election.list('-created_date')
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Election.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['elections']);
      resetForm();
      toast.success('Election created successfully');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Election.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['elections']);
      resetForm();
      toast.success('Election updated successfully');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Election.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['elections']);
      setDeleteConfirm(null);
      toast.success('Election deleted successfully');
    }
  });

  const batchUpdateMutation = useMutation({
    mutationFn: async ({ ids, status }) => {
      await Promise.all(ids.map(id => base44.entities.Election.update(id, { status })));
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['elections']);
      setSelectedElections([]);
      setBatchStatusValue('');
      toast.success('Elections updated successfully');
    }
  });

  const resetForm = () => {
    setShowForm(false);
    setEditingElection(null);
    setFormData({
      title: '',
      description: '',
      start_date: null,
      end_date: null,
      status: 'upcoming'
    });
  };

  const handleEdit = (election) => {
    setEditingElection(election);
    setFormData({
      title: election.title,
      description: election.description || '',
      start_date: election.start_date ? new Date(election.start_date) : null,
      end_date: election.end_date ? new Date(election.end_date) : null,
      status: election.status || 'upcoming'
    });
    setShowForm(true);
  };

  const toggleElectionSelection = (electionId) => {
    setSelectedElections(prev =>
      prev.includes(electionId)
        ? prev.filter(id => id !== electionId)
        : [...prev, electionId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedElections.length === elections.length) {
      setSelectedElections([]);
    } else {
      setSelectedElections(elections.map(e => e.id));
    }
  };

  const handleBatchStatusUpdate = () => {
    if (selectedElections.length > 0 && batchStatusValue) {
      batchUpdateMutation.mutate({ ids: selectedElections, status: batchStatusValue });
    }
  };

  const handleSubmit = () => {
    if (!formData.start_date || !formData.end_date) {
      toast.error('Please select both start and end dates');
      return;
    }

    const data = {
      ...formData,
      start_date: formData.start_date instanceof Date ? formData.start_date.toISOString() : new Date(formData.start_date).toISOString(),
      end_date: formData.end_date instanceof Date ? formData.end_date.toISOString() : new Date(formData.end_date).toISOString()
    };

    if (editingElection) {
      updateMutation.mutate({ id: editingElection.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const statusColors = {
    upcoming: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    active: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    closed: 'bg-slate-500/20 text-slate-300 border-slate-500/30'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <SecurityBadge type="shield" text="Admin Panel" />
            </div>
            <h1 className="text-3xl font-bold text-white">Manage Elections</h1>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Election
          </Button>
        </motion.div>

        {/* Batch Actions */}
        {selectedElections.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-blue-600/20 border border-blue-500/30 rounded-xl p-4 mb-6 backdrop-blur-sm"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <CheckSquare className="w-5 h-5 text-blue-400" />
                <span className="text-white font-medium">
                  {selectedElections.length} election{selectedElections.length > 1 ? 's' : ''} selected
                </span>
              </div>
              <div className="flex items-center gap-3 ml-auto">
                <Label className="text-slate-300 text-sm">Update Status:</Label>
                <Select value={batchStatusValue} onValueChange={setBatchStatusValue}>
                  <SelectTrigger className="w-32 bg-slate-800 border-slate-700 text-white">
                    <SelectValue placeholder="Select..." />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleBatchStatusUpdate}
                  disabled={!batchStatusValue || batchUpdateMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-500"
                >
                  {batchUpdateMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Apply'
                  )}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setSelectedElections([])}
                  className="text-slate-400 hover:text-white"
                >
                  Clear
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Elections list */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        ) : elections.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Vote className="w-16 h-16 text-slate-700 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Elections Yet</h3>
            <p className="text-slate-400 mb-6">Create your first election to get started</p>
            <Button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 hover:bg-blue-500"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Election
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {/* Select All */}
            <div className="flex items-center gap-3 px-2 py-1">
              <Checkbox
                checked={selectedElections.length === elections.length}
                onCheckedChange={toggleSelectAll}
                className="border-slate-600"
              />
              <span className="text-sm text-slate-400">Select All</span>
            </div>

            <AnimatePresence>
              {elections.map((election, i) => (
                <motion.div
                  key={election.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-slate-800/30 border border-slate-700/50 rounded-xl backdrop-blur-sm p-6 hover:border-slate-600/50 transition-colors"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <Checkbox
                        checked={selectedElections.includes(election.id)}
                        onCheckedChange={() => toggleElectionSelection(election.id)}
                        className="mt-1 border-slate-600"
                      />
                      <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-white">{election.title}</h3>
                        <Badge className={`${statusColors[election.status]} border`}>
                          {election.status?.charAt(0).toUpperCase() + election.status?.slice(1)}
                        </Badge>
                      </div>
                      {election.description && (
                        <p className="text-slate-400 text-sm mb-3 line-clamp-1">{election.description}</p>
                      )}
                      <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4" />
                          <span>{format(new Date(election.start_date), 'MMM d')} - {format(new Date(election.end_date), 'MMM d, yyyy')}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="w-4 h-4" />
                          <span>{election.total_votes || 0} votes</span>
                        </div>
                      </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link to={createPageUrl('AdminCandidates') + `?election_id=${election.id}`}>
                        <Button variant="outline" size="sm" className="border-slate-700 text-slate-300 hover:bg-slate-800">
                          <Users className="w-4 h-4 mr-1" />
                          Candidates
                        </Button>
                      </Link>
                      <Link to={createPageUrl('Results') + `?election_id=${election.id}`}>
                        <Button variant="outline" size="sm" className="border-slate-700 text-slate-300 hover:bg-slate-800">
                          Results
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(election)}
                        className="text-slate-400 hover:text-white hover:bg-slate-800"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteConfirm(election)}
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
            <DialogTitle>{editingElection ? 'Edit Election' : 'Create Election'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="text-slate-300">Title</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Election title"
                className="mt-1.5 bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div>
              <Label className="text-slate-300">Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the election..."
                className="mt-1.5 bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-slate-300">Start Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full mt-1.5 bg-slate-800 border-slate-700 text-white justify-start text-left font-normal"
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {formData.start_date ? format(formData.start_date, 'PPP') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-slate-900 border-slate-700" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={formData.start_date}
                      onSelect={(date) => setFormData({ ...formData, start_date: date })}
                      initialFocus
                      className="rounded-md border-0"
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <Label className="text-slate-300">End Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full mt-1.5 bg-slate-800 border-slate-700 text-white justify-start text-left font-normal"
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {formData.end_date ? format(formData.end_date, 'PPP') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-slate-900 border-slate-700" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={formData.end_date}
                      onSelect={(date) => setFormData({ ...formData, end_date: date })}
                      initialFocus
                      className="rounded-md border-0"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div>
              <Label className="text-slate-300">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger className="mt-1.5 bg-slate-800 border-slate-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetForm} className="border-slate-700 text-slate-300">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!formData.title || !formData.start_date || !formData.end_date}
              className="bg-blue-600 hover:bg-blue-500"
            >
              {editingElection ? 'Save Changes' : 'Create Election'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <AlertDialogContent className="bg-slate-900 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Election?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              This will permanently delete "{deleteConfirm?.title}" and all associated votes. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-slate-700 text-slate-300 hover:bg-slate-800">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate(deleteConfirm.id)}
              className="bg-red-600 hover:bg-red-500"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}