import { motion } from 'framer-motion';
import { Download, FileText } from 'lucide-react';
import { Card } from '../ui/Card';
import { sitePath } from '../../services/config';

// To update the CV, replace this file in frontend/public/cv/ and keep the name.
const CV_FILE = 'Arittro_Sarkar_CV.pdf';

export function CvSection() {
  return <motion.section id="cv" initial={{
    opacity: 0,
    y: 20
  }} whileInView={{
    opacity: 1,
    y: 0
  }} viewport={{
    once: true
  }}>
      <h3 className="text-2xl font-bold text-warm-50 mb-8">Curriculum Vitae</h3>
      <Card className="flex flex-col md:flex-row md:items-center gap-6">
        <div className="p-3 rounded-full bg-electric-500/10 self-start md:self-center">
          <FileText className="h-6 w-6 text-electric-500" />
        </div>
        <p className="flex-1 text-slate-400 leading-relaxed">
          My education, experience, published CVEs, CTF results, projects and
          certifications in one PDF.
        </p>
        <a href={sitePath(`cv/${CV_FILE}`)} download={CV_FILE} className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium whitespace-nowrap transition-colors duration-300 bg-electric-500 text-white hover:bg-electric-600 shadow-lg shadow-electric-500/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-navy-900 focus:ring-electric-500">
          <Download className="mr-2 h-4 w-4" />
          Download CV
        </a>
      </Card>
    </motion.section>;
}
