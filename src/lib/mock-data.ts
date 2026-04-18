
export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  badgeIds?: string[];
  cvUrl?: string;
  headline?: string;
  college?: string;
  degree?: string;
}

export interface Application {
  id: string;
  userId: string;
  jobId: string;
  dateApplied: string;
  matchScore: number;
  status: 'Pending' | 'Shortlisted' | 'Rejected' | 'Hired';
  keywordsMatched: string[];
  cvUrl: string;
}

export interface Job {
  id: string;
  employerId: string;
  title: string;
  company: string;
  location: string;
  workMode: 'Remote' | 'On-site' | 'Hybrid';
  salaryRange: string;
  description: string;
  requirements: string[];
  type: 'Full-time' | 'Part-time' | 'Internship' | 'Freelance' | 'Contract';
  industry: string;
  images?: string[];
  matchPercentage?: number;
  isAIPick?: boolean;
}

export interface College {
  CollegeID: string;
  CollegeName: string;
}

export interface Degree {
  DegreeID: string;
  DegreeName: string;
}

export interface JobCategory {
  JobCategoryID: string;
  JobTitle: string;
  Domain: string;
}

export interface JobType {
  id: string;
  name: 'Internship' | 'Part-time' | 'Full-time' | 'Freelance' | 'Contract';
}

export interface Badge {
    id: string;
    name: string;
    description: string;
    icon: string;
}


export const mockUsers: User[] = [
  { id: 'user-1', name: 'Alice Johnson', email: 'alice@example.com', avatar: 'https://placehold.co/100x100.png', badgeIds: ['b-01', 'b-03', 'b-04'] },
  { id: 'user-2', name: 'Bob Williams', email: 'bob@example.com', avatar: 'https://placehold.co/100x100.png', badgeIds: ['b-02'] },
  { id: 'user-3', name: 'Charlie Brown', email: 'charlie@example.com', avatar: 'https://placehold.co/100x100.png', badgeIds: ['b-05'] },
  { id: 'user-4', name: 'Diana Prince', email: 'diana@example.com', avatar: 'https://placehold.co/100x100.png' },
];

export const mockJobs: Job[] = [
  {
    id: '1',
    employerId: 'emp-1',
    title: 'Frontend Developer',
    company: 'Innovate Inc.',
    location: 'San Francisco, CA',
    workMode: 'Remote',
    salaryRange: '$120k - $150k',
    description: 'We are looking for a skilled Frontend Developer to join our team. You will be responsible for building the client-side of our web applications.',
    requirements: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS'],
    type: 'Full-time',
    industry: 'IT',
    images: ['https://placehold.co/600x400.png', 'https://placehold.co/600x400.png', 'https://placehold.co/600x400.png'],
    matchPercentage: 85,
  },
  {
    id: '2',
    employerId: 'emp-1',
    title: 'Product Designer',
    company: 'Creative Solutions',
    location: 'New York, NY',
    workMode: 'Hybrid',
    salaryRange: '$100k - $130k',
    description: 'Seeking a talented Product Designer to create amazing user experiences. The ideal candidate should have an eye for clean and artful design.',
    requirements: ['Figma', 'UI/UX Design', 'Prototyping'],
    type: 'Full-time',
    industry: 'Design',
    images: ['https://placehold.co/600x400.png', 'https://placehold.co/600x400.png'],
  },
  {
    id: '3',
    employerId: 'emp-2',
    title: 'Digital Marketing Intern',
    company: 'Growth Co.',
    location: 'Austin, TX',
    workMode: 'On-site',
    salaryRange: '$20/hr',
    description: 'Exciting internship opportunity for a marketing student to learn the ropes of digital marketing, including SEO, SEM, and social media campaigns.',
    requirements: ['Marketing', 'SEO', 'Social Media'],
    type: 'Internship',
    industry: 'Marketing',
    images: ['https://placehold.co/600x400.png'],
    matchPercentage: 92,
  },
  {
    id: '4',
    employerId: 'emp-1',
    title: 'Backend Engineer',
    company: 'DataStream',
    location: 'Remote',
    workMode: 'Remote',
    salaryRange: '$130k - $160k',
    description: 'Join our backend team to build and maintain the server-side logic, databases, and APIs for our high-traffic applications.',
    requirements: ['Node.js', 'PostgreSQL', 'AWS', 'Docker'],
    type: 'Full-time',
    industry: 'IT',
    images: ['https://placehold.co/600x400.png', 'https://placehold.co/600x400.png'],
    isAIPick: true,
    matchPercentage: 88,
  },
  {
    id: '5',
    employerId: 'emp-2',
    title: 'Finance Analyst',
    company: 'Capital Investments',
    location: 'Chicago, IL',
    workMode: 'On-site',
    salaryRange: '$90k - $110k',
    description: 'We are hiring a Finance Analyst to provide accurate and data-based information on company’s profitability, solvency, stability and liquidity.',
    requirements: ['Financial Modeling', 'Excel', 'SQL'],
    type: 'Full-time',
    industry: 'Finance',
    images: ['https://placehold.co/600x400.png'],
  },
  {
    id: '6',
    employerId: 'emp-1',
    title: 'UX/UI Design Intern',
    company: 'PixelPerfect',
    location: 'Remote',
    workMode: 'Remote',
    salaryRange: '$25/hr',
    description: 'A great opportunity for a design student to gain hands-on experience in UX/UI design for mobile and web applications.',
    requirements: ['Figma', 'Adobe XD', 'User Research'],
    type: 'Internship',
    industry: 'Design',
    images: ['https://placehold.co/600x400.png', 'https://placehold.co/600x400.png'],
  },
];

export const mockApplications: Application[] = [
    // Applications for Job 1 (Frontend Developer)
    { id: 'app-1', userId: 'user-1', jobId: '1', dateApplied: '2024-07-20', matchScore: 95, status: 'Shortlisted', keywordsMatched: ['React', 'TypeScript', 'Next.js'], cvUrl: '#' },
    { id: 'app-2', userId: 'user-2', jobId: '1', dateApplied: '2024-07-21', matchScore: 78, status: 'Pending', keywordsMatched: ['React', 'Tailwind CSS'], cvUrl: '#' },
    // Applications for Job 2 (Product Designer)
    { id: 'app-3', userId: 'user-3', jobId: '2', dateApplied: '2024-07-22', matchScore: 88, status: 'Pending', keywordsMatched: ['Figma', 'UI/UX Design'], cvUrl: '#' },
    // Applications for Job 4 (Backend Engineer)
    { id: 'app-4', userId: 'user-1', jobId: '4', dateApplied: '2024-07-23', matchScore: 82, status: 'Pending', keywordsMatched: ['Node.js', 'AWS'], cvUrl: '#' },
    { id: 'app-5', userId: 'user-4', jobId: '4', dateApplied: '2024-07-24', matchScore: 65, status: 'Rejected', keywordsMatched: ['Node.js', 'Docker'], cvUrl: '#' },
];

export const mockColleges: College[] = [
    { "CollegeID": "C001", "CollegeName": "St. Xavier's College, Mumbai" },
    { "CollegeID": "C002", "CollegeName": "Mithibai College of Arts, Chauhan Institute of Science & Amrutben Jivanlal College of Commerce and Economics" },
    { "CollegeID": "C003", "CollegeName": "Jai Hind College, Mumbai" },
    { "CollegeID": "C004", "CollegeName": "HR College of Commerce and Economics" },
    { "CollegeID": "C005", "CollegeName": "KC College, Churchgate" },
    { "CollegeID": "C006", "CollegeName": "Ramnarain Ruia Autonomous College" },
    { "CollegeID": "C007", "CollegeName": "Sophia College for Women" },
    { "CollegeID": "C008", "CollegeName": "DG Ruparel College of Arts, Science and Commerce" },
    { "CollegeID": "C009", "CollegeName": "VJTI - Veermata Jijabai Technological Institute" },
    { "CollegeID": "C010", "CollegeName": "ICT - Institute of Chemical Technology" },
    { "CollegeID": "C011", "CollegeName": "SPIT - Sardar Patel Institute of Technology" },
    { "CollegeID": "C012", "CollegeName": "NMIMS University" },
    { "CollegeID": "C013", "CollegeName": "Somaiya Vidyavihar University" },
    { "CollegeID": "C014", "CollegeName": "Wilson College, Mumbai" },
    { "CollegeID": "C015", "CollegeName": "Chetana’s Hazarimal Somani College of Commerce and Economics" },
    { "CollegeID": "C016", "CollegeName": "IIT Bombay" },
    { "CollegeID": "C017", "CollegeName": "TISS - Tata Institute of Social Sciences" },
    { "CollegeID": "C018", "CollegeName": "St. Andrew’s College of Arts, Science and Commerce" },
    { "CollegeID": "C019", "CollegeName": "Guru Nanak Khalsa College" },
    { "CollegeID": "C020", "CollegeName": "Elphinstone College" },
    { "CollegeID": "C021", "CollegeName": "Lala Lajpatrai College of Commerce and Economics" },
    { "CollegeID": "C022", "CollegeName": "SIES College of Arts, Science and Commerce" },
    { "CollegeID": "C023", "CollegeName": "Tolani College of Commerce" },
    { "CollegeID": "C024", "CollegeName": "Pillai College of Engineering" },
    { "CollegeID": "C025", "CollegeName": "Fr. Conceicao Rodrigues College of Engineering" },
    { "CollegeID": "C026", "CollegeName": "St. Francis Institute of Technology" },
    { "CollegeID": "C027", "CollegeName": "Thakur College of Engineering and Technology" },
    { "CollegeID": "C028", "CollegeName": "Universal College of Engineering" },
    { "CollegeID": "C029", "CollegeName": "Vivekanand Education Society’s Institute of Technology (VESIT)" },
    { "CollegeID": "C030", "CollegeName": "KJ Somaiya College of Engineering" }
];

export const mockDegrees: Degree[] = [
    { "DegreeID": "D001", "DegreeName": "B.Sc in Physics" },
    { "DegreeID": "D002", "DegreeName": "B.Sc in Chemistry" },
    { "DegreeID": "D003", "DegreeName": "B.Sc in Computer Science" },
    { "DegreeID": "D004", "DegreeName": "B.Sc in IT" },
    { "DegreeID": "D005", "DegreeName": "B.Sc in Biotechnology" },
    { "DegreeID": "D006", "DegreeName": "B.Sc in Mathematics" },
    { "DegreeID": "D007", "DegreeName": "B.Sc in Zoology" },
    { "DegreeID": "D008", "DegreeName": "B.Sc in Botany" },
    { "DegreeID": "D009", "DegreeName": "B.Tech in Computer Science" },
    { "DegreeID": "D010", "DegreeName": "B.Tech in Information Technology" },
    { "DegreeID": "D011", "DegreeName": "B.Tech in Artificial Intelligence & Machine Learning" },
    { "DegreeID": "D012", "DegreeName": "B.Tech in Data Science" },
    { "DegreeID": "D013", "DegreeName": "B.Tech in Mechanical Engineering" },
    { "DegreeID": "D014", "DegreeName": "B.Tech in Civil Engineering" },
    { "DegreeID": "D015", "DegreeName": "B.Tech in Electrical Engineering" },
    { "DegreeID": "D016", "DegreeName": "B.Tech in Electronics & Telecommunication" },
    { "DegreeID": "D017", "DegreeName": "B.Com (General)" },
    { "DegreeID": "D018", "DegreeName": "B.Com in Accounting and Finance (BAF)" },
    { "DegreeID": "D019", "DegreeName": "B.Com in Banking and Insurance (BBI)" },
    { "DegreeID": "D020", "DegreeName": "B.Com in Financial Markets (BFM)" },
    { "DegreeID": "D021", "DegreeName": "BMS - Bachelor of Management Studies" },
    { "DegreeID": "D022", "DegreeName": "BBA - Bachelor of Business Administration" },
    { "DegreeID": "D023", "DegreeName": "BA in Economics" },
    { "DegreeID": "D024", "DegreeName": "BA in Psychology" },
    { "DegreeID": "D025", "DegreeName": "BA in Sociology" },
    { "DegreeID": "D026", "DegreeName": "BA in English Literature" },
    { "DegreeID": "D027", "DegreeName": "B.Voc in Software Development" },
    { "DegreeID": "D028", "DegreeName": "B.Voc in Tourism and Hospitality" },
    { "DegreeID": "D029", "DegreeName": "MBA in Finance" },
    { "DegreeID": "D030", "DegreeName": "MBA in HR" },
    { "DegreeID": "D031", "DegreeName": "MBA in Marketing" },
    { "DegreeID": "D032", "DegreeName": "M.Sc in Data Science" },
    { "DegreeID": "D033", "DegreeName": "M.Sc in Biotechnology" },
    { "DegreeID": "D034", "DegreeName": "M.Tech in Computer Science" },
    { "DegreeID": "D035", "DegreeName": "M.Tech in Mechanical Engineering" },
    { "DegreeID": "D036", "DegreeName": "MCA - Master of Computer Applications" },
    { "DegreeID": "D037", "DegreeName": "PhD in Computer Science" },
    { "DegreeID": "D038", "DegreeName": "PhD in Biotechnology" }
];

export const mockJobCategories: JobCategory[] = [
    { "JobCategoryID": "J001", "JobTitle": "Software Engineer", "Domain": "IT" },
    { "JobCategoryID": "J002", "JobTitle": "Web Developer", "Domain": "IT" },
    { "JobCategoryID": "J003", "JobTitle": "Mobile App Developer", "Domain": "IT" },
    { "JobCategoryID": "J004", "JobTitle": "Data Analyst", "Domain": "Analytics" },
    { "JobCategoryID": "J005", "JobTitle": "Machine Learning Engineer", "Domain": "AI/ML" },
    { "JobCategoryID": "J006", "JobTitle": "Cloud Engineer", "Domain": "Cloud" },
    { "JobCategoryID": "J007", "JobTitle": "UI/UX Designer", "Domain": "Design" },
    { "JobCategoryID": "J008", "JobTitle": "Graphic Designer", "Domain": "Design" },
    { "JobCategoryID": "J009", "JobTitle": "Digital Marketing Specialist", "Domain": "Marketing" },
    { "JobCategoryID": "J010", "JobTitle": "SEO Analyst", "Domain": "Marketing" },
    { "JobCategoryID": "J011", "JobTitle": "Content Writer", "Domain": "Content" },
    { "JobCategoryID": "J012", "JobTitle": "Business Analyst", "Domain": "Business" },
    { "JobCategoryID": "J013", "JobTitle": "HR Executive", "Domain": "HR" },
    { "JobCategoryID": "J014", "JobTitle": "Finance Analyst", "Domain": "Finance" },
    { "JobCategoryID": "J015", "JobTitle": "Sales Executive", "Domain": "Sales" },
    { "JobCategoryID": "J016", "JobTitle": "Operations Manager", "Domain": "Operations" },
    { "JobCategoryID": "J017", "JobTitle": "Research Intern", "Domain": "Research" },
    { "JobCategoryID": "J018", "JobTitle": "Teaching Assistant", "Domain": "Education" },
    { "JobCategoryID": "J019", "JobTitle": "Healthcare Assistant", "Domain": "Healthcare" },
    { "JobCategoryID": "J020", "JobTitle": "Legal Associate", "Domain": "Law" }
];


export const mockJobTypes: JobType[] = [
  { id: 'jt-1', name: 'Internship' },
  { id: 'jt-2', name: 'Part-time' },
  { id: 'jt-3', name: 'Full-time' },
  { id: 'jt-4', name: 'Freelance' },
  { id: 'jt-5', name: 'Contract' },
];

export const mockBadges: Badge[] = [
    { id: 'b-01', name: 'Top Intern Hunter', description: 'Applied to 20+ internships.', icon: '🎓' },
    { id: 'b-02', name: 'Early Bird Applier', description: 'Applied within 24 hours of a job posting.', icon: '🐦' },
    { id: 'b-03', name: 'Skill Master', description: 'Added 10+ verified skills or certifications.', icon: '🛠️' },
    { id: 'b-04', name: 'Streak Keeper', description: 'Logged in for 7 consecutive days.', icon: '🔥' },
    { id: 'b-05', name: 'Application Pro', description: '50+ successful applications.', icon: '🚀' },
];

    
