import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class PDFGenerator {
  constructor() {
    this.defaultOptions = {
      size: 'LETTER',
      margins: {
        top: 50,
        bottom: 50,
        left: 50,
        right: 50
      },
      colors: {
        primary: '#2c3e50',
        secondary: '#34495e',
        accent: '#3498db',
        text: '#2c3e50',
        lightText: '#7f8c8d'
      },
      fonts: {
        title: { size: 24, weight: 'bold' },
        heading: { size: 14, weight: 'bold' },
        subheading: { size: 12, weight: 'bold' },
        body: { size: 10, weight: 'normal' },
        small: { size: 9, weight: 'normal' }
      }
    };
  }

  /**
   * Generate ATS-friendly PDF resume
   * @param {Object} resumeData - Structured resume data
   * @param {string} outputPath - Path to save the PDF
   * @returns {Promise<string>} Path to generated PDF
   */
  async generateATSResume(resumeData, outputPath) {
    return new Promise((resolve, reject) => {
      try {
        // Ensure output directory exists
        const outputDir = path.dirname(outputPath);
        if (!fs.existsSync(outputDir)) {
          fs.mkdirSync(outputDir, { recursive: true });
        }

        // Create PDF document
        const doc = new PDFDocument({
          size: 'LETTER',
          margins: this.defaultOptions.margins,
          info: {
            Title: `${resumeData.personalInfo?.name || 'Resume'} - Resume`,
            Author: resumeData.personalInfo?.name || 'Unknown',
            Subject: 'Professional Resume',
            Keywords: 'resume, cv, professional',
            Creator: 'AI Resume Assistant'
          }
        });

        // Pipe to file
        const writeStream = fs.createWriteStream(outputPath);
        doc.pipe(writeStream);

        // Generate resume content
        this.addPersonalInfo(doc, resumeData.personalInfo);
        this.addSummary(doc, resumeData.summary, resumeData.title);
        this.addExperience(doc, resumeData.experience);
        this.addEducation(doc, resumeData.education);
        this.addSkills(doc, resumeData.skills);
        this.addCertifications(doc, resumeData.certifications);
        this.addProjects(doc, resumeData.projects);
        this.addAdditionalSections(doc, resumeData);

        // Finalize PDF
        doc.end();

        writeStream.on('finish', () => {
          console.log('✅ PDF generated successfully:', outputPath);
          resolve(outputPath);
        });

        writeStream.on('error', (error) => {
          console.error('❌ PDF write error:', error);
          reject(error);
        });

      } catch (error) {
        console.error('❌ PDF generation error:', error);
        reject(error);
      }
    });
  }

  addPersonalInfo(doc, personalInfo) {
    if (!personalInfo) return;

    const { name, email, phone, location, linkedin, github, portfolio, website } = personalInfo;

    // Name - Large and prominent
    if (name) {
      doc.fontSize(24)
        .fillColor(this.defaultOptions.colors.primary)
        .font('Helvetica-Bold')
        .text(name.toUpperCase(), { align: 'center' });
      
      doc.moveDown(0.3);
    }

    // Professional Title (if available)
    doc.fontSize(12)
      .fillColor(this.defaultOptions.colors.secondary)
      .font('Helvetica')
      .text('', { align: 'center' });

    // Contact Information - Compact and ATS-friendly
    const contactInfo = [];
    if (email) contactInfo.push(`Email: ${email}`);
    if (phone) contactInfo.push(`Phone: ${phone}`);
    if (location) contactInfo.push(`Location: ${location}`);

    if (contactInfo.length > 0) {
      doc.fontSize(10)
        .fillColor(this.defaultOptions.colors.text)
        .font('Helvetica')
        .text(contactInfo.join(' | '), { align: 'center' });
    }

    // Links - separate line for ATS parsing
    const links = [];
    if (linkedin) links.push(`LinkedIn: ${linkedin}`);
    if (github) links.push(`GitHub: ${github}`);
    if (portfolio) links.push(`Portfolio: ${portfolio}`);
    if (website) links.push(`Website: ${website}`);

    if (links.length > 0) {
      doc.fontSize(9)
        .fillColor(this.defaultOptions.colors.accent)
        .text(links.join(' | '), { align: 'center' });
    }

    doc.moveDown(1);
    this.addSectionDivider(doc);
  }

  addSummary(doc, summary, title) {
    if (!summary && !title) return;

    this.addSectionHeader(doc, 'PROFESSIONAL SUMMARY');

    if (title) {
      doc.fontSize(11)
        .fillColor(this.defaultOptions.colors.secondary)
        .font('Helvetica-Bold')
        .text(title);
      doc.moveDown(0.3);
    }

    if (summary) {
      doc.fontSize(10)
        .fillColor(this.defaultOptions.colors.text)
        .font('Helvetica')
        .text(summary, { align: 'justify' });
    }

    doc.moveDown(1);
  }

  addExperience(doc, experience) {
    if (!experience || experience.length === 0) return;

    this.addSectionHeader(doc, 'WORK EXPERIENCE');

    experience.forEach((job, index) => {
      // Company and Position
      doc.fontSize(12)
        .fillColor(this.defaultOptions.colors.secondary)
        .font('Helvetica-Bold')
        .text(job.position || 'Position');

      // Company, Location, Dates
      const jobInfo = [];
      if (job.company) jobInfo.push(job.company);
      if (job.location) jobInfo.push(job.location);
      
      doc.fontSize(10)
        .fillColor(this.defaultOptions.colors.text)
        .font('Helvetica-Bold')
        .text(jobInfo.join(' | '));

      // Dates
      const dateRange = this.formatDateRange(job.startDate, job.endDate);
      if (dateRange) {
        doc.fontSize(9)
          .fillColor(this.defaultOptions.colors.lightText)
          .font('Helvetica-Oblique')
          .text(dateRange);
      }

      doc.moveDown(0.3);

      // Description
      if (job.description) {
        doc.fontSize(10)
          .fillColor(this.defaultOptions.colors.text)
          .font('Helvetica')
          .text(job.description);
        doc.moveDown(0.2);
      }

      // Achievements - Bullet points
      if (job.achievements && job.achievements.length > 0) {
        job.achievements.forEach(achievement => {
          doc.fontSize(10)
            .fillColor(this.defaultOptions.colors.text)
            .font('Helvetica')
            .text(`• ${achievement}`, {
              indent: 20,
              paragraphGap: 3
            });
        });
      }

      if (index < experience.length - 1) {
        doc.moveDown(0.8);
      }
    });

    doc.moveDown(1);
  }

  addEducation(doc, education) {
    if (!education || education.length === 0) return;

    this.addSectionHeader(doc, 'EDUCATION');

    education.forEach((edu, index) => {
      // Degree and Field
      const degreeText = edu.field 
        ? `${edu.degree} in ${edu.field}` 
        : edu.degree;

      doc.fontSize(12)
        .fillColor(this.defaultOptions.colors.secondary)
        .font('Helvetica-Bold')
        .text(degreeText || 'Degree');

      // Institution and Location
      const eduInfo = [];
      if (edu.institution) eduInfo.push(edu.institution);
      if (edu.location) eduInfo.push(edu.location);

      doc.fontSize(10)
        .fillColor(this.defaultOptions.colors.text)
        .font('Helvetica')
        .text(eduInfo.join(' | '));

      // Graduation Date and GPA
      const extraInfo = [];
      if (edu.graduationDate) extraInfo.push(`Graduated: ${edu.graduationDate}`);
      if (edu.gpa) extraInfo.push(`GPA: ${edu.gpa}`);

      if (extraInfo.length > 0) {
        doc.fontSize(9)
          .fillColor(this.defaultOptions.colors.lightText)
          .font('Helvetica-Oblique')
          .text(extraInfo.join(' | '));
      }

      // Honors
      if (edu.honors && edu.honors.length > 0) {
        doc.moveDown(0.2);
        doc.fontSize(9)
          .fillColor(this.defaultOptions.colors.text)
          .font('Helvetica')
          .text(`Honors: ${edu.honors.join(', ')}`);
      }

      if (index < education.length - 1) {
        doc.moveDown(0.6);
      }
    });

    doc.moveDown(1);
  }

  addSkills(doc, skills) {
    if (!skills) return;

    const hasSkills = Object.values(skills).some(
      arr => Array.isArray(arr) && arr.length > 0
    );

    if (!hasSkills) return;

    this.addSectionHeader(doc, 'SKILLS');

    const skillCategories = [
      { key: 'technical', label: 'Technical Skills' },
      { key: 'tools', label: 'Tools & Technologies' },
      { key: 'languages', label: 'Programming Languages' },
      { key: 'soft', label: 'Soft Skills' }
    ];

    skillCategories.forEach(category => {
      const categorySkills = skills[category.key];
      if (categorySkills && categorySkills.length > 0) {
        doc.fontSize(10)
          .fillColor(this.defaultOptions.colors.secondary)
          .font('Helvetica-Bold')
          .text(`${category.label}:`, { continued: true })
          .fillColor(this.defaultOptions.colors.text)
          .font('Helvetica')
          .text(` ${categorySkills.join(', ')}`);
        
        doc.moveDown(0.3);
      }
    });

    doc.moveDown(0.7);
  }

  addCertifications(doc, certifications) {
    if (!certifications || certifications.length === 0) return;

    this.addSectionHeader(doc, 'CERTIFICATIONS');

    certifications.forEach((cert, index) => {
      doc.fontSize(11)
        .fillColor(this.defaultOptions.colors.secondary)
        .font('Helvetica-Bold')
        .text(cert.name || 'Certification');

      const certInfo = [];
      if (cert.issuer) certInfo.push(cert.issuer);
      if (cert.date) certInfo.push(cert.date);
      if (cert.credentialId) certInfo.push(`ID: ${cert.credentialId}`);

      if (certInfo.length > 0) {
        doc.fontSize(9)
          .fillColor(this.defaultOptions.colors.text)
          .font('Helvetica')
          .text(certInfo.join(' | '));
      }

      if (index < certifications.length - 1) {
        doc.moveDown(0.5);
      }
    });

    doc.moveDown(1);
  }

  addProjects(doc, projects) {
    if (!projects || projects.length === 0) return;

    this.addSectionHeader(doc, 'PROJECTS');

    projects.forEach((project, index) => {
      doc.fontSize(11)
        .fillColor(this.defaultOptions.colors.secondary)
        .font('Helvetica-Bold')
        .text(project.name || 'Project', { continued: project.link ? true : false });

      if (project.link) {
        doc.fontSize(9)
          .fillColor(this.defaultOptions.colors.accent)
          .font('Helvetica')
          .text(` (${project.link})`);
      } else {
        doc.text('');
      }

      if (project.description) {
        doc.fontSize(10)
          .fillColor(this.defaultOptions.colors.text)
          .font('Helvetica')
          .text(project.description);
      }

      if (project.technologies && project.technologies.length > 0) {
        doc.fontSize(9)
          .fillColor(this.defaultOptions.colors.lightText)
          .font('Helvetica-Oblique')
          .text(`Technologies: ${project.technologies.join(', ')}`);
      }

      if (index < projects.length - 1) {
        doc.moveDown(0.6);
      }
    });

    doc.moveDown(1);
  }

  addAdditionalSections(doc, resumeData) {
    // Awards
    if (resumeData.awards && resumeData.awards.length > 0) {
      this.addSectionHeader(doc, 'AWARDS & ACHIEVEMENTS');
      resumeData.awards.forEach(award => {
        doc.fontSize(10)
          .fillColor(this.defaultOptions.colors.text)
          .font('Helvetica')
          .text(`• ${award}`);
      });
      doc.moveDown(1);
    }

    // Languages
    if (resumeData.languages && resumeData.languages.length > 0) {
      this.addSectionHeader(doc, 'LANGUAGES');
      const languageText = resumeData.languages
        .map(lang => `${lang.language} (${lang.proficiency})`)
        .join(', ');
      
      doc.fontSize(10)
        .fillColor(this.defaultOptions.colors.text)
        .font('Helvetica')
        .text(languageText);
      
      doc.moveDown(1);
    }

    // Volunteer Experience
    if (resumeData.volunteer && resumeData.volunteer.length > 0) {
      this.addSectionHeader(doc, 'VOLUNTEER EXPERIENCE');
      
      resumeData.volunteer.forEach((vol, index) => {
        doc.fontSize(11)
          .fillColor(this.defaultOptions.colors.secondary)
          .font('Helvetica-Bold')
          .text(vol.role || 'Volunteer Role');

        const volInfo = [];
        if (vol.organization) volInfo.push(vol.organization);
        
        doc.fontSize(10)
          .fillColor(this.defaultOptions.colors.text)
          .font('Helvetica')
          .text(volInfo.join(' | '));

        const dateRange = this.formatDateRange(vol.startDate, vol.endDate);
        if (dateRange) {
          doc.fontSize(9)
            .fillColor(this.defaultOptions.colors.lightText)
            .font('Helvetica-Oblique')
            .text(dateRange);
        }

        if (vol.description) {
          doc.moveDown(0.2);
          doc.fontSize(10)
            .fillColor(this.defaultOptions.colors.text)
            .font('Helvetica')
            .text(vol.description);
        }

        if (index < resumeData.volunteer.length - 1) {
          doc.moveDown(0.6);
        }
      });
    }
  }

  addSectionHeader(doc, title) {
    doc.fontSize(14)
      .fillColor(this.defaultOptions.colors.primary)
      .font('Helvetica-Bold')
      .text(title.toUpperCase());
    
    // Add underline
    const titleWidth = doc.widthOfString(title);
    doc.moveTo(doc.x, doc.y + 2)
      .lineTo(doc.x + titleWidth, doc.y + 2)
      .strokeColor(this.defaultOptions.colors.accent)
      .lineWidth(2)
      .stroke();
    
    doc.moveDown(0.5);
  }

  addSectionDivider(doc) {
    const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
    doc.moveTo(doc.page.margins.left, doc.y)
      .lineTo(doc.page.margins.left + pageWidth, doc.y)
      .strokeColor('#e0e0e0')
      .lineWidth(0.5)
      .stroke();
    doc.moveDown(0.5);
  }

  formatDateRange(startDate, endDate) {
    if (!startDate) return '';
    
    const end = endDate && endDate.toLowerCase() !== 'present' 
      ? endDate 
      : 'Present';
    
    return `${startDate} - ${end}`;
  }
}

export default new PDFGenerator();
