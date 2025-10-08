import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class PDFGenerator {
  constructor() {
    this.margins = {
      top: 50,
      bottom: 50,
      left: 72,
      right: 72
    };
    this.pageWidth = 612; // Letter size width in points
    this.contentWidth = this.pageWidth - this.margins.left - this.margins.right;
  }

  /**
   * Generate ATS-optimized PDF resume
   */
  async generateATSResumePDF(resumeData, outputPath) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'LETTER',
          margins: this.margins,
          bufferPages: true
        });

        const stream = fs.createWriteStream(outputPath);
        doc.pipe(stream);

        // Header with name and contact
        this.addHeader(doc, resumeData.personalInfo);
        
        // Summary section
        if (resumeData.summary) {
          this.addSummary(doc, resumeData.summary);
        }

        // Experience section
        if (resumeData.experience && resumeData.experience.length > 0) {
          this.addExperience(doc, resumeData.experience);
        }

        // Education section
        if (resumeData.education && resumeData.education.length > 0) {
          this.addEducation(doc, resumeData.education);
        }

        // Other sections (Skills, Certifications, etc.)
        this.addOtherSections(doc, resumeData);

        doc.end();

        stream.on('finish', () => {
          resolve(outputPath);
        });

        stream.on('error', (error) => {
          reject(error);
        });

      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Add header with name and contact information
   */
  addHeader(doc, personalInfo) {
    if (!personalInfo) return;

    // Name - larger and bold
    doc.fontSize(16)
       .font('Helvetica-Bold')
       .text(personalInfo.name || 'Name Not Provided', this.margins.left, this.margins.top);

    // Contact info on same line or next line
    const contactParts = [];
    if (personalInfo.email) contactParts.push(personalInfo.email);
    if (personalInfo.phone) contactParts.push(personalInfo.phone);
    if (personalInfo.location) contactParts.push(personalInfo.location);
    if (personalInfo.linkedin) contactParts.push(personalInfo.linkedin);

    if (contactParts.length > 0) {
      doc.moveDown(0.3)
         .fontSize(10)
         .font('Helvetica')
         .text(contactParts.join(' | '), this.margins.left);
    }

    doc.moveDown(1.5);
  }

  /**
   * Add professional summary section
   */
  addSummary(doc, summary) {
    if (!summary) return;

    // Section header
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('PROFESSIONAL SUMMARY', this.margins.left);
    
    doc.moveDown(0.3);

    // Summary content
    doc.fontSize(10)
       .font('Helvetica')
       .text(summary, this.margins.left, doc.y, {
         width: this.contentWidth,
         align: 'left'
       });

    doc.moveDown(1.5);
  }

  /**
   * Add experience section
   */
  addExperience(doc, experiences) {
    if (!experiences || experiences.length === 0) return;

    // Section header
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('EXPERIENCE', this.margins.left);
    
    doc.moveDown(0.5);

    experiences.forEach((exp, index) => {
      const startY = doc.y;

      // Company name and position - left aligned
      doc.fontSize(11)
         .font('Helvetica-Bold')
         .text(exp.company || 'Company Name', this.margins.left, startY);

      // Dates - right aligned on same line
      if (exp.startDate || exp.endDate) {
        const dates = `${exp.startDate || ''} - ${exp.endDate || 'Present'}`;
        doc.fontSize(10)
           .font('Helvetica')
           .text(dates, this.margins.left, startY, {
             width: this.contentWidth,
             align: 'right'
           });
      }

      // Position/title
      if (exp.position) {
        doc.moveDown(0.2)
           .fontSize(10)
           .font('Helvetica-Oblique')
           .text(exp.position, this.margins.left);
      }

      // Location
      if (exp.location) {
        doc.moveDown(0.1)
           .fontSize(10)
           .font('Helvetica')
           .text(exp.location, this.margins.left);
      }

      doc.moveDown(0.3);

      // Responsibilities as bullet points
      if (exp.responsibilities && Array.isArray(exp.responsibilities)) {
        exp.responsibilities.forEach(resp => {
          const bulletX = this.margins.left;
          const textX = this.margins.left + 15;
          
          doc.fontSize(10)
             .font('Helvetica')
             .text('•', bulletX, doc.y);
          
          doc.text(resp, textX, doc.y - 10, {
            width: this.contentWidth - 15,
            align: 'left'
          });
          
          doc.moveDown(0.2);
        });
      } else if (exp.description) {
        // If description instead of responsibilities array
        const bulletX = this.margins.left;
        const textX = this.margins.left + 15;
        
        doc.fontSize(10)
           .font('Helvetica')
           .text('•', bulletX, doc.y);
        
        doc.text(exp.description, textX, doc.y - 10, {
          width: this.contentWidth - 15,
          align: 'left'
        });
        
        doc.moveDown(0.2);
      }

      // Add spacing between experiences
      if (index < experiences.length - 1) {
        doc.moveDown(0.8);
      }
    });

    doc.moveDown(1);
  }

  /**
   * Add education section
   */
  addEducation(doc, education) {
    if (!education || education.length === 0) return;

    // Section header
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('EDUCATION', this.margins.left);
    
    doc.moveDown(0.5);

    education.forEach((edu, index) => {
      const startY = doc.y;

      // Institution name - left aligned
      doc.fontSize(11)
         .font('Helvetica-Bold')
         .text(edu.institution || 'Institution Name', this.margins.left, startY);

      // Graduation date - right aligned on same line
      if (edu.graduationDate || edu.endDate || edu.year) {
        const date = edu.graduationDate || edu.endDate || edu.year;
        doc.fontSize(10)
           .font('Helvetica')
           .text(date, this.margins.left, startY, {
             width: this.contentWidth,
             align: 'right'
           });
      }

      // Degree and field
      doc.moveDown(0.2);
      const degreeText = [edu.degree, edu.fieldOfStudy].filter(Boolean).join(' in ');
      if (degreeText) {
        doc.fontSize(10)
           .font('Helvetica')
           .text(degreeText, this.margins.left);
      }

      // Location
      if (edu.location) {
        doc.moveDown(0.1)
           .fontSize(10)
           .font('Helvetica')
           .text(edu.location, this.margins.left);
      }

      // GPA or honors
      if (edu.gpa) {
        doc.moveDown(0.1)
           .fontSize(10)
           .font('Helvetica')
           .text(`GPA: ${edu.gpa}`, this.margins.left);
      }

      // Add spacing between education entries
      if (index < education.length - 1) {
        doc.moveDown(0.8);
      }
    });

    doc.moveDown(1);
  }

  /**
   * Add other sections (Skills, Certifications, Projects, etc.)
   */
  addOtherSections(doc, resumeData) {
    // Skills
    if (resumeData.skills) {
      doc.fontSize(12)
         .font('Helvetica-Bold')
         .text('SKILLS', this.margins.left);
      
      doc.moveDown(0.3);

      let skillsText = '';
      if (typeof resumeData.skills === 'string') {
        skillsText = resumeData.skills;
      } else if (Array.isArray(resumeData.skills)) {
        skillsText = resumeData.skills.join(', ');
      } else if (typeof resumeData.skills === 'object') {
        // Handle categorized skills
        const categories = [];
        for (const [category, skills] of Object.entries(resumeData.skills)) {
          const skillsList = Array.isArray(skills) ? skills.join(', ') : skills;
          categories.push(`${category}: ${skillsList}`);
        }
        skillsText = categories.join('\n');
      }

      doc.fontSize(10)
         .font('Helvetica')
         .text(skillsText, this.margins.left, doc.y, {
           width: this.contentWidth,
           align: 'left'
         });

      doc.moveDown(1);
    }

    // Certifications
    if (resumeData.certifications && resumeData.certifications.length > 0) {
      doc.fontSize(12)
         .font('Helvetica-Bold')
         .text('CERTIFICATIONS', this.margins.left);
      
      doc.moveDown(0.3);

      resumeData.certifications.forEach(cert => {
        const bulletX = this.margins.left;
        const textX = this.margins.left + 15;
        
        let certText = '';
        if (typeof cert === 'string') {
          certText = cert;
        } else {
          certText = cert.name || cert.title || '';
          if (cert.issuer) certText += ` - ${cert.issuer}`;
          if (cert.date) certText += ` (${cert.date})`;
        }
        
        doc.fontSize(10)
           .font('Helvetica')
           .text('•', bulletX, doc.y);
        
        doc.text(certText, textX, doc.y - 10, {
          width: this.contentWidth - 15,
          align: 'left'
        });
        
        doc.moveDown(0.2);
      });

      doc.moveDown(1);
    }

    // Projects
    if (resumeData.projects && resumeData.projects.length > 0) {
      doc.fontSize(12)
         .font('Helvetica-Bold')
         .text('PROJECTS', this.margins.left);
      
      doc.moveDown(0.3);

      resumeData.projects.forEach(project => {
        const startY = doc.y;

        // Project name
        const projectName = typeof project === 'string' ? project : (project.name || project.title);
        doc.fontSize(10)
           .font('Helvetica-Bold')
           .text(projectName, this.margins.left, startY);

        // Project date on same line (right-aligned)
        if (typeof project === 'object' && project.date) {
          doc.fontSize(10)
             .font('Helvetica')
             .text(project.date, this.margins.left, startY, {
               width: this.contentWidth,
               align: 'right'
             });
        }

        doc.moveDown(0.2);

        // Project description
        if (typeof project === 'object' && project.description) {
          const bulletX = this.margins.left;
          const textX = this.margins.left + 15;
          
          doc.fontSize(10)
             .font('Helvetica')
             .text('•', bulletX, doc.y);
          
          doc.text(project.description, textX, doc.y - 10, {
            width: this.contentWidth - 15,
            align: 'left'
          });
        }

        doc.moveDown(0.5);
      });

      doc.moveDown(0.5);
    }

    // Languages
    if (resumeData.languages && resumeData.languages.length > 0) {
      doc.fontSize(12)
         .font('Helvetica-Bold')
         .text('LANGUAGES', this.margins.left);
      
      doc.moveDown(0.3);

      const languagesText = resumeData.languages.map(lang => {
        // Handle string
        if (typeof lang === 'string') return lang;
        
        // Handle object with different possible structures
        const name = lang.name || lang.language || lang.Language;
        const proficiency = lang.proficiency || lang.level || lang.Proficiency;
        
        // Skip if no valid name found
        if (!name) return null;
        
        // Return with or without proficiency
        return proficiency ? `${name} (${proficiency})` : name;
      }).filter(Boolean).join(', '); // Filter out null values

      // Only display if we have valid language text
      if (languagesText) {
        doc.fontSize(10)
           .font('Helvetica')
           .text(languagesText, this.margins.left);

        doc.moveDown(1);
      }
    }

    // Awards
    if (resumeData.awards && resumeData.awards.length > 0) {
      doc.fontSize(12)
         .font('Helvetica-Bold')
         .text('AWARDS & HONORS', this.margins.left);
      
      doc.moveDown(0.3);

      resumeData.awards.forEach(award => {
        const bulletX = this.margins.left;
        const textX = this.margins.left + 15;
        
        const awardText = typeof award === 'string' ? award : 
          (award.date ? `${award.name} (${award.date})` : award.name);
        
        doc.fontSize(10)
           .font('Helvetica')
           .text('•', bulletX, doc.y);
        
        doc.text(awardText, textX, doc.y - 10, {
          width: this.contentWidth - 15,
          align: 'left'
        });
        
        doc.moveDown(0.2);
      });

      doc.moveDown(1);
    }

    // Volunteer Experience
    if (resumeData.volunteer && resumeData.volunteer.length > 0) {
      doc.fontSize(12)
         .font('Helvetica-Bold')
         .text('VOLUNTEER EXPERIENCE', this.margins.left);
      
      doc.moveDown(0.3);

      resumeData.volunteer.forEach(vol => {
        const startY = doc.y;

        // Organization name
        const orgName = typeof vol === 'string' ? vol : (vol.organization || vol.name);
        doc.fontSize(10)
           .font('Helvetica-Bold')
           .text(orgName, this.margins.left, startY);

        // Date on same line (right-aligned)
        if (typeof vol === 'object' && vol.date) {
          doc.fontSize(10)
             .font('Helvetica')
             .text(vol.date, this.margins.left, startY, {
               width: this.contentWidth,
               align: 'right'
             });
        }

        doc.moveDown(0.2);

        // Role
        if (typeof vol === 'object' && vol.role) {
          doc.fontSize(10)
             .font('Helvetica-Oblique')
             .text(vol.role, this.margins.left);
          doc.moveDown(0.1);
        }

        // Description
        if (typeof vol === 'object' && vol.description) {
          const bulletX = this.margins.left;
          const textX = this.margins.left + 15;
          
          doc.fontSize(10)
             .font('Helvetica')
             .text('•', bulletX, doc.y);
          
          doc.text(vol.description, textX, doc.y - 10, {
            width: this.contentWidth - 15,
            align: 'left'
          });
        }

        doc.moveDown(0.5);
      });
    }
  }
}

export default new PDFGenerator();
