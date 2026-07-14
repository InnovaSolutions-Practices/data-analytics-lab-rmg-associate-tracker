export const defaultAssociate = {
  // Identity
  empId: "",
  name: "",
  phone: "",
  email: "",

  // Status & Skills
  status: "",
  benchStartDate: "",
  experience: "",
  primarySkill: "",
  secondarySkill: "",
  skills: "",

  // Deployment
  opportunity: "",
  stage: "",
  availabilityDate: new Date().toISOString().split("T")[0],
  trainingRequired: "",
  comments: "",

  // Training
  trainingName: "",
  assignedBy: "",
  trainingStatus: "not_started",
  trainingStartDate: new Date().toISOString().split("T")[0],
  trainingCompletionDate: "",
  trainingDescription: "",
};
