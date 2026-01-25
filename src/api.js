const BASE_URL = "http://127.0.0.1:8000";

export const uploadPhoto = async (file) => {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch(`${BASE_URL}/upload-photo`, {
    method: "POST",
    body: form,
  });
  return res.json();
};

export const matchFace = async (file) => {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch(`${BASE_URL}/match-face`, {
    method: "POST",
    body: form,
  });
  return res.json();
};

export const getPersons = async () => {
  const res = await fetch(`${BASE_URL}/persons`);
  return res.json();
};
