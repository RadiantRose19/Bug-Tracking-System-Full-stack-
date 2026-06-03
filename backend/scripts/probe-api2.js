import axios from "axios";

const origins = [
  "https://t4e-testserver.onrender.com",
  "https://t4e-testserver.onrender.com/api",
];

const paths = [
  "/",
  "/portal",
  "/student",
  "/students/E0323055",
  "/dataset/setA",
  "/datasets/setA",
  "/set/setA",
  "/sets/setA",
  "/open/setA",
  "/users/auth",
  "/auth",
  "/login",
];

const body = {
  studentId: "E0323055",
  id: "E0323055",
  email: "E0323055",
  password: "728548",
  set: "setA",
  studentSet: "setA",
};

for (const origin of origins) {
  for (const path of paths) {
    const url = `${origin}${path}`;
    try {
      const getRes = await axios.get(url, {
        validateStatus: () => true,
        timeout: 25000,
      });
      const getBody = JSON.stringify(getRes.data).slice(0, 120);
      if (!getBody.includes("API is running")) {
        console.log("GET", url, getRes.status, getBody);
      }
    } catch (e) {
      console.log("GET", url, "ERR", e.message);
    }
    try {
      const postRes = await axios.post(url, body, {
        validateStatus: () => true,
        timeout: 25000,
      });
      const postBody = JSON.stringify(postRes.data).slice(0, 120);
      if (!postBody.includes("API is running")) {
        console.log("POST", url, postRes.status, postBody);
      }
    } catch (e) {
      console.log("POST", url, "ERR", e.message);
    }
  }
}

console.log("done");
