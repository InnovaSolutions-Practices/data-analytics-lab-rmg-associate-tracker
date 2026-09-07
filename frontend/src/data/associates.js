const associates = [
  {
    id: 1,
    empId: "107716",
    name: "Karuna Ramamoorthy",
    status: "Available",
    benchDays: 45,
    benchStartDate: "2025-05-15",
    experience: "6y",
    lastCustomer: "Franklin Covey",
    comments: "Strong Informatica developer. Ready for customer interviews.",
    skills: ["Informatica", "SQL", "IICS", "PowerCenter"],
    opportunity: "Health First",
    stage: "Identified",

    opportunities: [
      {
        id: 1,
        title: "Franklin Covey (12859)",
        date: "Jun 2025",
        status: "submitted",
        badges: ["Submitted", "Pending"],
        description:
          "Profile shared with client. Awaiting feedback from hiring manager.",
      },
      {
        id: 2,
        title: "Health First",
        date: "May 2025",
        status: "progress",
        badges: ["Customer Evaluation"],
        description:
          "Technical interview scheduled for next week.",
      },
    ],

    trainings: [
      {
        id: 1,
        title: "Python, DataFrames & Gen AI",
        date: "Jun 2025",
        status: "progress",
        badges: ["In Progress"],
        description:
          "Assigned by Masrath. Assessment planned by July.",
      },
      {
        id: 2,
        title: "CI/CD - GitHub & Jenkins",
        date: "Apr 2025",
        status: "completed",
        badges: ["Completed"],
        description:
          "Successfully completed hands-on DevOps workshop.",
      },
    ],
  },

  {
    id: 2,
    empId: "107590",
    name: "Somisetty Sravanthi",
    status: "Available",
    benchDays: 38,
    benchStartDate: "2025-05-22",
    experience: "4y",
    lastCustomer: "Hyundai",
    comments: "Excellent SQL skills. Needs AWS exposure.",
    skills: ["Informatica", "SQL", "Kafka"],
    opportunity: "Hyundai",
    stage: "Submitted",

    opportunities: [
      {
        id: 1,
        title: "Hyundai",
        date: "Jun 2025",
        status: "submitted",
        badges: ["Submitted"],
        description:
          "Resume submitted to customer. Waiting for evaluation.",
      },
    ],

    trainings: [
      {
        id: 1,
        title: "AWS S3 & Lambda",
        date: "Jun 2025",
        status: "progress",
        badges: ["In Progress"],
        description:
          "Cloud enablement training assigned by RMG.",
      },
    ],
  },

  {
    id: 3,
    empId: "107529",
    name: "MD Aurangzeb",
    status: "Available",
    benchDays: 42,
    benchStartDate: "2025-05-18",
    experience: "5y",
    lastCustomer: "Hyundai",
    comments: "Ready for customer discussions.",
    skills: ["Informatica", "SQL", "Kafka"],
    opportunity: "Hyundai",
    stage: "Submitted",

    opportunities: [
      {
        id: 1,
        title: "Hyundai",
        date: "Jun 2025",
        status: "rejected",
        badges: ["Customer Eval", "Not Cleared"],
        description:
          "Customer requested additional Kafka experience.",
      },
    ],

    trainings: [
      {
        id: 1,
        title: "Advanced Kafka",
        date: "Jun 2025",
        status: "progress",
        badges: ["In Progress"],
        description:
          "Recommended after customer feedback.",
      },
    ],
  },

  {
    id: 4,
    empId: "107457",
    name: "Sameer Namdeo",
    status: "RIF Initiated",
    benchDays: 65,
    benchStartDate: "2025-04-20",
    experience: "7y",
    lastCustomer: "Infosys",
    comments: "Currently under RIF process.",
    skills: ["PySpark", "Lambda", "Snowflake"],
    opportunity: "-",
    stage: "-",

    opportunities: [],

    trainings: [
      {
        id: 1,
        title: "Snowflake Advanced",
        date: "May 2025",
        status: "completed",
        badges: ["Completed"],
        description:
          "Completed advanced Snowflake optimization course.",
      },
    ],
  },

  {
    id: 5,
    empId: "108546",
    name: "Dinesh Venu",
    status: "Available",
    benchDays: 29,
    benchStartDate: "2025-06-01",
    experience: "5y",
    lastCustomer: "Hyundai",
    comments: "Suitable for data engineering opportunities.",
    skills: ["IICS", "SQL", "Snowflake"],
    opportunity: "Hyundai",
    stage: "Customer Eval",

    opportunities: [
      {
        id: 1,
        title: "Hyundai",
        date: "Jun 2025",
        status: "progress",
        badges: ["Customer Eval"],
        description:
          "Technical evaluation in progress.",
      },
    ],

    trainings: [
      {
        id: 1,
        title: "PySpark & Delta Lake",
        date: "Jun 2025",
        status: "progress",
        badges: ["In Progress"],
        description:
          "Training assigned to improve project readiness.",
      },
    ],
  },
];

export default associates;