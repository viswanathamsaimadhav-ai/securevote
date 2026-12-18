import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Loader2, FileText } from 'lucide-react';
import { format } from 'date-fns';
import jsPDF from 'jspdf';

export default function ReportGenerator({ elections, votes, candidates, selectedElection }) {
  const [generating, setGenerating] = useState(false);

  const generatePDFReport = async () => {
    setGenerating(true);
    
    // Small delay for UI feedback
    await new Promise(resolve => setTimeout(resolve, 500));

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPosition = 20;

    // Header
    doc.setFontSize(20);
    doc.setTextColor(59, 130, 246);
    doc.text('SecureVote Analytics Report', pageWidth / 2, yPosition, { align: 'center' });
    
    yPosition += 10;
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${format(new Date(), 'PPP')}`, pageWidth / 2, yPosition, { align: 'center' });
    
    yPosition += 15;

    // Election Info
    if (selectedElection) {
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text(`Election: ${selectedElection.title}`, 20, yPosition);
      yPosition += 8;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Status: ${selectedElection.status}`, 20, yPosition);
      yPosition += 6;
      doc.text(`Period: ${format(new Date(selectedElection.start_date), 'PP')} - ${format(new Date(selectedElection.end_date), 'PP')}`, 20, yPosition);
      yPosition += 15;
    } else {
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('All Elections Summary', 20, yPosition);
      yPosition += 15;
    }

    // Overview Stats
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('Overview Statistics', 20, yPosition);
    yPosition += 8;

    doc.setFontSize(10);
    const totalVotes = votes.length;
    const uniqueVoters = new Set(votes.map(v => v.voter_email)).size;
    const activeElections = elections.filter(e => e.status === 'active').length;

    doc.text(`Total Votes Cast: ${totalVotes}`, 25, yPosition);
    yPosition += 6;
    doc.text(`Unique Voters: ${uniqueVoters}`, 25, yPosition);
    yPosition += 6;
    doc.text(`Active Elections: ${activeElections}`, 25, yPosition);
    yPosition += 6;
    doc.text(`Total Elections: ${elections.length}`, 25, yPosition);
    yPosition += 15;

    // Candidate Performance
    if (candidates.length > 0) {
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text('Candidate Performance', 20, yPosition);
      yPosition += 8;

      const filteredCandidates = selectedElection 
        ? candidates.filter(c => c.election_id === selectedElection.id)
        : candidates;

      const candidatePerformance = filteredCandidates
        .map(candidate => {
          const candidateVotes = votes.filter(v => v.candidate_id === candidate.id).length;
          const percentage = totalVotes > 0 ? ((candidateVotes / totalVotes) * 100).toFixed(1) : 0;
          return { name: candidate.name, votes: candidateVotes, percentage };
        })
        .sort((a, b) => b.votes - a.votes)
        .slice(0, 10); // Top 10

      doc.setFontSize(10);
      candidatePerformance.forEach((perf, idx) => {
        if (yPosition > 270) {
          doc.addPage();
          yPosition = 20;
        }
        doc.text(`${idx + 1}. ${perf.name}: ${perf.votes} votes (${perf.percentage}%)`, 25, yPosition);
        yPosition += 6;
      });
      yPosition += 10;
    }

    // Election Breakdown
    if (!selectedElection && elections.length > 0) {
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text('Election Breakdown', 20, yPosition);
      yPosition += 8;

      doc.setFontSize(10);
      elections.forEach(election => {
        if (yPosition > 270) {
          doc.addPage();
          yPosition = 20;
        }
        const electionVotes = votes.filter(v => v.election_id === election.id).length;
        doc.text(`${election.title}: ${electionVotes} votes`, 25, yPosition);
        yPosition += 6;
      });
    }

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `SecureVote • Blockchain-Secured Voting • Page ${i} of ${pageCount}`,
        pageWidth / 2,
        285,
        { align: 'center' }
      );
    }

    // Save
    const filename = selectedElection 
      ? `${selectedElection.title.replace(/[^a-z0-9]/gi, '_')}_report_${format(new Date(), 'yyyy-MM-dd')}.pdf`
      : `all_elections_report_${format(new Date(), 'yyyy-MM-dd')}.pdf`;
    
    doc.save(filename);
    setGenerating(false);
  };

  return (
    <Button
      onClick={generatePDFReport}
      disabled={generating || votes.length === 0}
      className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white"
    >
      {generating ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Download className="w-4 h-4 mr-2" />
          Download Report
        </>
      )}
    </Button>
  );
}