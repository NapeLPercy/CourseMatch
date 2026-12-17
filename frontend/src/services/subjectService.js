import { api } from "./api";

export async function getSubjects() {
  const res = api.get(`/api/subjects`);
  return res;
}

export async function getAllSystemSubjects() {
  const res = await api.get(`/api/subjects/all`);
  return res;
}

export async function addStudentSubjects(subjectsData) {
  const res = api.post(`/api/subjects/add`, { subjectsData });
  return res;
}

export async function updateMark(studentSubjectId, subjectBatchId, newSubjectMark) {
  return api.patch(`/api/subjects/${studentSubjectId}/${subjectBatchId}`, {
    newSubjectMark,
  });
}

export async function selectSubjectCategory(batchId) {
  return api.patch(`/api/subjects/selected-category/${batchId}`);
}

export async function getAllSubjectCategories() {
  return api.get(`/api/subjects/categories`);
}
