import axios from "axios";

const base = process.env.API_BASE_URL || "https://t4e-testserver.onrender.com/api";
const creds = {
  studentId: process.env.STUDENT_ID,
  id: process.env.STUDENT_ID,
  password: process.env.STUDENT_PASSWORD,
  set: process.env.STUDENT_SET,
  studentSet: process.env.STUDENT_SET,
};

const paths = [
  "",
  "/",
  "/login",
  "/auth/login",
  "/student/login",
  "/students/login",
  "/auth/student",
  "/student",
  "/students",
  "/dataset",
  "/datasets",
  `/datasets/${process.env.STUDENT_SET}`,
  `/set/${process.env.STUDENT_SET}`,
  `/sets/${process.env.STUDENT_SET}`,
  "/portal",
  "/open",
  "/health",
];

for (const path of paths) {
  const url = `${base.replace(/\/$/, "")}${path}`;
  for (const method of ["GET", "POST"]) {
    try {
      const res =
        method === "GET"
          ? await axios.get(url, { validateStatus: () => true, timeout: 25000 })
          : await axios.post(url, creds, {
              validateStatus: () => true,
              timeout: 25000,
            });
      const body = JSON.stringify(res.data);
      console.log(`${method} ${url} -> ${res.status} ${body.slice(0, 400)}`);
    } catch (err) {
      console.log(`${method} ${url} -> ERR ${err.message}`);
    }
  }
}
