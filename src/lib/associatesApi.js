// import { requireSupabase } from "./supabase";
// import {
//   mapAssociateFromDb,
//   mapAssociateToDb,
//   mapOpportunityToDb,
//   mapTrainingToDb,
// } from "./associateMappers";

// export async function fetchAssociates() {
//   const { data, error } = await requireSupabase()
//     .from("associates")
//     .select("*")
//     .order("full_name");

//   if (error) throw error;

//   return (data ?? []).map((row) => mapAssociateFromDb(row));
// }

// export async function fetchAssociateByEmpId(empId) {
//   const { data: associate, error } = await requireSupabase()
//     .from("associates")
//     .select("*")
//     .eq("employee_id", empId)
//     .single();

//   if (error) throw error;

//   const [opportunitiesResult, trainingsResult] = await Promise.all([
//     requireSupabase()
//       .from("opportunities")
//       .select("*")
//       .eq("associate_id", empId)
//       .order("opportunity_date", { ascending: false }),
//     requireSupabase()
//       .from("trainings")
//       .select("*")
//       .eq("associate_id", empId)
//       .order("start_date", { ascending: false }),
//   ]);

//   if (opportunitiesResult.error) throw opportunitiesResult.error;
//   if (trainingsResult.error) throw trainingsResult.error;

//   return mapAssociateFromDb(
//     associate,
//     opportunitiesResult.data ?? [],
//     trainingsResult.data ?? []
//   );
// }

// export async function employeeIdExists(empId) {
//   const { data, error } = await requireSupabase()
//     .from("associates")
//     .select("employee_id")
//     .eq("employee_id", empId)
//     .maybeSingle();

//   if (error) throw error;
//   return Boolean(data);
// }

// export async function createAssociate(formValues) {
//   const payload = mapAssociateToDb(formValues);

//   const { error } = await requireSupabase().from("associates").insert(payload);

//   if (error) throw error;

//   return payload.employee_id;
// }

// export async function bulkCreateAssociates(rows) {
//   const payload = rows.map((row) =>
//     row.dbPayload ? row.dbPayload : mapAssociateToDb(row.mapped ?? row)
//   );

//   const { data, error } = await requireSupabase()
//     .from("associates")
//     .upsert(payload, { onConflict: "employee_id" })
//     .select("employee_id");

//   if (error) throw error;

//   return data ?? [];
// }

// export async function updateAssociate(empId, formValues) {
//   const payload = mapAssociateToDb({ ...formValues, empId });
//   delete payload.employee_id;

//   const { error } = await requireSupabase()
//     .from("associates")
//     .update(payload)
//     .eq("employee_id", empId);

//   if (error) throw error;
// }

// export async function createOpportunity(associateId, form) {
//   const payload = mapOpportunityToDb(associateId, form);

//   const { data, error } = await requireSupabase()
//     .from("opportunities")
//     .insert(payload)
//     .select("id")
//     .single();

//   if (error) throw error;

//   return data.id;
// }

// export async function updateOpportunity(id, associateId, form) {
//   const { associate_id, ...payload } = mapOpportunityToDb(associateId, form);

//   const { error } = await requireSupabase()
//     .from("opportunities")
//     .update(payload)
//     .eq("id", id);

//   if (error) throw error;
// }

// export async function createTraining(associateId, form) {
//   const payload = mapTrainingToDb(associateId, form);

//   const { data, error } = await requireSupabase()
//     .from("trainings")
//     .insert(payload)
//     .select("id")
//     .single();

//   if (error) throw error;

//   return data.id;
// }

// export async function updateTraining(id, associateId, form) {
//   const { associate_id, ...payload } = mapTrainingToDb(associateId, form);

//   const { error } = await requireSupabase()
//     .from("trainings")
//     .update(payload)
//     .eq("id", id);

//   if (error) throw error;
// }
import { requireSupabase } from "./supabase";
import {
  getTodayISO,
  mapAssociateFromDb,
  mapAssociateToDb,
  mapOpportunityToDb,
  mapTrainingToDb,
  STAGE_TO_OPPORTUNITY_STATUS,
} from "./associateMappers";

export async function fetchAssociates() {
  const { data, error } = await requireSupabase()
    .from("associates")
    .select("*")
    .order("full_name");

  if (error) throw error;

  return (data ?? []).map((row) => mapAssociateFromDb(row));
}

export async function fetchAssociateByEmpId(empId) {
  const { data: associate, error } = await requireSupabase()
    .from("associates")
    .select("*")
    .eq("employee_id", empId)
    .single();

  if (error) throw error;

  const [opportunitiesResult, trainingsResult] = await Promise.all([
    requireSupabase()
      .from("opportunities")
      .select("*")
      .eq("associate_id", empId)
      .order("opportunity_date", { ascending: false }),

    requireSupabase()
      .from("trainings")
      .select("*")
      .eq("associate_id", empId)
      .order("start_date", { ascending: false }),
  ]);

  if (opportunitiesResult.error) throw opportunitiesResult.error;
  if (trainingsResult.error) throw trainingsResult.error;

  return mapAssociateFromDb(
    associate,
    opportunitiesResult.data ?? [],
    trainingsResult.data ?? []
  );
}

export async function employeeIdExists(empId) {
  const { data, error } = await requireSupabase()
    .from("associates")
    .select("employee_id")
    .eq("employee_id", empId)
    .maybeSingle();

  if (error) throw error;

  return Boolean(data);
}

export async function createAssociate(formValues) {
  const supabase = requireSupabase();

  // Create Associate
  const associatePayload = mapAssociateToDb(formValues);

  const { error: associateError } = await supabase
    .from("associates")
    .insert(associatePayload);

  if (associateError) throw associateError;

  const associateId = associatePayload.employee_id;

  // Seed Opportunity Journey when a current opportunity is provided
  if (formValues.opportunity?.trim()) {
    const opportunityPayload = mapOpportunityToDb(associateId, {
      title: formValues.opportunity.trim(),
      date: formValues.availabilityDate || getTodayISO(),
      status:
        STAGE_TO_OPPORTUNITY_STATUS[formValues.stage] ||
        "customer_evaluation",
      description: formValues.comments || null,
    });

    const { error: opportunityError } = await supabase
      .from("opportunities")
      .insert(opportunityPayload);

    if (opportunityError) throw opportunityError;
  }

  // Seed Learning Journey when a training name is provided
  if (formValues.trainingName?.trim()) {
    const trainingPayload = mapTrainingToDb(associateId, {
      title: formValues.trainingName.trim(),
      assignedBy: formValues.assignedBy,
      status: formValues.trainingStatus || "not_started",
      startDate: formValues.trainingStartDate || getTodayISO(),
      completionDate: formValues.trainingCompletionDate,
      description: formValues.trainingDescription,
    });

    const { error: trainingError } = await supabase
      .from("trainings")
      .insert(trainingPayload);

    if (trainingError) throw trainingError;
  }

  return associateId;
}

export async function bulkCreateAssociates(rows) {
  const payload = rows.map((row) =>
    row.dbPayload ? row.dbPayload : mapAssociateToDb(row.mapped ?? row)
  );

  const { data, error } = await requireSupabase()
    .from("associates")
    .upsert(payload, { onConflict: "employee_id" })
    .select("employee_id");

  if (error) throw error;

  return data ?? [];
}

export async function updateAssociate(empId, formValues) {
  const payload = mapAssociateToDb({ ...formValues, empId });

  delete payload.employee_id;

  const { error } = await requireSupabase()
    .from("associates")
    .update(payload)
    .eq("employee_id", empId);

  if (error) throw error;
}

export async function createOpportunity(associateId, form) {
  const payload = mapOpportunityToDb(associateId, form);

  const { data, error } = await requireSupabase()
    .from("opportunities")
    .insert(payload)
    .select("id")
    .single();

  if (error) throw error;

  return data.id;
}

export async function updateOpportunity(id, associateId, form) {
  const { associate_id, ...payload } = mapOpportunityToDb(
    associateId,
    form
  );

  const { error } = await requireSupabase()
    .from("opportunities")
    .update(payload)
    .eq("id", id);

  if (error) throw error;
}

export async function createTraining(associateId, form) {
  const payload = mapTrainingToDb(associateId, form);

  const { data, error } = await requireSupabase()
    .from("trainings")
    .insert(payload)
    .select("id")
    .single();

  if (error) throw error;

  return data.id;
}

export async function updateTraining(id, associateId, form) {
  const { associate_id, ...payload } = mapTrainingToDb(
    associateId,
    form
  );

  const { error } = await requireSupabase()
    .from("trainings")
    .update(payload)
    .eq("id", id);

  if (error) throw error;
}