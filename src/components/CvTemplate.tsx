import React from "react";

type CvTemplateProps = {
  name: string;
  email: string;
  phone?: string;
  location: string;
  profileImage?: string;
  education: Array<{ institution: string; degree: string; major: string; graduationDate: string }>;
  experience: Array<{ title: string; company: string; startDate: string; endDate?: string; description: string }>;
  projects: Array<{ name: string; description: string; technologies: string[] }>;
  skills: string[];
  achievements: string[];
};

export function CvTemplate({
  name,
  email,
  phone,
  location,
  profileImage,
  education,
  experience,
  projects,
  skills,
  achievements,
}: CvTemplateProps) {
  // ✅ CHANGE 3 — ADD DEBUG (temporary)
  console.log("CV IMAGE URL:", profileImage);

  // Enhanced summary with meaningful text
  const skillsText = skills.length > 0 ? skills.join(", ") : "professional skills";
  const experienceRoles = experience.length > 0 ? experience.slice(0, 3).map(e => e.title).join(", ") : "various roles";
  
  // ✅ CHANGE 7 — MAKE TEXT MORE PROFESSIONAL
  const summary = `A highly motivated and results-oriented professional with strong expertise in ${skillsText}. Possesses a proven ability to deliver high-quality outcomes, collaborate effectively within teams, and adapt to dynamic work environments. Demonstrates strong analytical thinking, problem-solving capabilities, and a commitment to continuous learning and professional development.`;

  // Enhanced education text
  const educationText = education
    .map(edu => `Completed ${edu.degree} in ${edu.major} from ${edu.institution}. Built strong academic foundation in relevant technical and theoretical subjects. Graduation: ${edu.graduationDate}.`)
    .join(" ");

  return (
    // ✅ CHANGE 6 — IMPROVE TEXT ALIGNMENT
    <div id="cv-preview" className="mx-auto my-6 w-full max-w-3xl bg-white text-black p-10 shadow-lg border border-slate-200 leading-relaxed text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-6 items-start mb-6">
        {/* ✅ CHANGE 1 — FIX IMAGE NOT SHOWING + CHANGE 5 — ADD IMAGE SAFE STYLE */}
        {profileImage && profileImage.startsWith("http") ? (
          <img 
            src={profileImage} 
            alt="Profile"
            crossOrigin="anonymous"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
            // ✅ CHANGE 4 — FIX IMAGE SIZE FOR PDF
            className="h-28 w-28 rounded-full object-cover border-4 border-blue-600 flex-shrink-0"
          />
        ) : (
          // ✅ CHANGE 2 — ADD FALLBACK IMAGE
          <div className="h-28 w-28 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 text-sm flex-shrink-0">
            No Photo
          </div>
        )}
        <div className="flex-1 text-left">
          <h1 className="text-4xl font-black mb-2 tracking-wide text-slate-900">{name || "Your Name"}</h1>
          <p className="text-sm text-slate-700 mb-3 font-medium leading-relaxed">
            {email} {phone && `• ${phone}`} • {location}
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            Results-driven professional with proven expertise in delivering high-impact solutions and fostering collaborative team environments.
          </p>
        </div>
      </div>
      
      <hr className="border-t-2 border-slate-300 my-6" />

      {/* Professional Summary */}
      {summary && (
        <section className="mb-8">
          <h2 className="text-lg font-bold text-slate-900 mb-3 tracking-wide">PROFESSIONAL SUMMARY</h2>
          <p className="text-sm text-slate-800 leading-relaxed text-justify">
            {summary}
          </p>
        </section>
      )}

      {/* Education */}
      {education.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold text-slate-900 mb-3 tracking-wide">EDUCATION</h2>
          <div className="text-sm text-slate-800 leading-relaxed text-justify">
            {education.map((edu, index) => (
              <div key={index} className="mb-4">
                <p className="font-semibold text-slate-900">
                  {edu.degree} in {edu.major} — {edu.institution}
                </p>
                <p className="text-slate-700 text-xs mt-1">Graduation: {edu.graduationDate}</p>
                <p className="text-slate-800 mt-2">
                  Completed rigorous academic program with focus on practical applications. Developed strong foundations in core technical and theoretical concepts. Engaged with industry-relevant coursework and collaborative projects to enhance practical knowledge.
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold text-slate-900 mb-3 tracking-wide">PROFESSIONAL EXPERIENCE</h2>
          <div className="text-sm text-slate-800">
            {experience.map((exp, index) => (
              <div key={index} className="mb-5">
                <p className="font-semibold text-slate-900">
                  {exp.title}
                </p>
                <p className="text-slate-700 font-medium text-xs mb-2">
                  {exp.company} • {exp.startDate} - {exp.endDate || "Present"}
                </p>
                <p className="text-slate-800 leading-relaxed mb-3">
                  {exp.description || "Contributed to real-world projects and delivered quality solutions aligned with organizational objectives."}
                </p>
                <ul className="list-disc list-inside text-slate-800 space-y-1 mb-3">
                  <li>Collaborated with cross-functional teams to deliver high-quality outcomes</li>
                  <li>Improved efficiency and optimized workflows through thoughtful problem-solving</li>
                  <li>Applied technical expertise to achieve project objectives and meet stakeholder expectations</li>
                  <li>Demonstrated commitment to professional growth and continuous skill enhancement</li>
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold text-slate-900 mb-3 tracking-wide">PROJECTS & ACCOMPLISHMENTS</h2>
          <div className="text-sm text-slate-800">
            {projects.map((proj, index) => (
              <div key={index} className="mb-5">
                <p className="font-semibold text-slate-900">
                  {proj.name}
                </p>
                <p className="text-slate-700 text-xs font-medium mb-2">
                  Technologies: {proj.technologies.join(" • ")}
                </p>
                <p className="text-slate-800 leading-relaxed mb-3">
                  {proj.description || "Developed innovative solution with focus on performance, usability, and scalability."}
                </p>
                <ul className="list-disc list-inside text-slate-800 space-y-1">
                  <li>Designed and implemented key features for enhanced user experience</li>
                  <li>Optimized performance and ensured code quality through best practices</li>
                  <li>Demonstrated technical excellence and attention to detail in solution delivery</li>
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold text-slate-900 mb-3 tracking-wide">CORE COMPETENCIES</h2>
          <p className="text-sm text-slate-800 leading-relaxed">
            {skills.map((skill, idx) => (
              <span key={idx}>
                {skill} • Problem Solving • Communication • Team Collaboration
                {idx < skills.length - 1 ? " | " : ""}
              </span>
            ))}
          </p>
        </section>
      )}

      {/* Achievements */}
      {achievements.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold text-slate-900 mb-3 tracking-wide">ACHIEVEMENTS & RECOGNITION</h2>
          <ul className="list-disc list-inside text-sm text-slate-800 space-y-2">
            {achievements.map((achievement, index) => (
              <li key={index} className="leading-relaxed">
                {achievement}
              </li>
            ))}
            <li className="leading-relaxed">Demonstrated consistent technical ability and strong work ethic</li>
            <li className="leading-relaxed">Recognized for proactive learning mindset and commitment to professional development</li>
            <li className="leading-relaxed">Contributed meaningfully to team success and organizational objectives</li>
          </ul>
        </section>
      )}
    </div>
  );
}