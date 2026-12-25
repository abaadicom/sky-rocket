export const workspaceStorage = 'skyrocket-workspace-v1';
export const demoRoleStorage = 'skyrocket-active-demo-role';
export const bookCourse = 1;

export function isBookAdministrator(role) {
 return role==='manager'||role==='supervisor';
}

export function curriculumStage(snapshot, course) {
 return snapshot?.curriculumStages?.[course]??'draft';
}

export function curriculumVisible(snapshot, role, course) {
 const stage=curriculumStage(snapshot,course);
 if(role==='manager')return true;
 if(role==='supervisor')return stage==='supervisor'||stage==='learners';
 return (role==='teacher'||role==='student')&&stage==='learners';
}

export function bookAccess(snapshot, role, course) {
 if(Number(course?.id)!==bookCourse||!snapshot)return false;
 if(!curriculumVisible(snapshot,role,course.id))return false;
 if(isBookAdministrator(role))return true;
 if(role==='teacher')return Number(course.teacher)===Number(snapshot.users.find(user=>user.role===role&&user.active)?.id);
 if(role==='student'){
  const student=snapshot.users.find(user=>user.role===role&&user.active);
  return !!student&&snapshot.students.some(row=>Number(row.id)===Number(student.id)&&Number(row.course)===bookCourse);
 }
 return false;
}

export function hasLocalBookAccess() {
 try {
  const snapshot=JSON.parse(localStorage.getItem(workspaceStorage)||'null');
  const role=sessionStorage.getItem(demoRoleStorage);
  if(!snapshot)return role==='manager';
  return bookAccess(snapshot,role,snapshot?.courses.find(course=>Number(course.id)===bookCourse));
 } catch {
  return false;
 }
}
