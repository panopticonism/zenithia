export const validateRecaptcha = async (token: string): Promise<boolean> => {
  const recaptchaResponse = await fetch(
    "https://www.google.com/recaptcha/api/siteverify",
    {
      method: "POST",
      body: new URLSearchParams({
        secret: process.env.RECAPTCHA_SECRET_KEY || "",
        response: token,
      }),
    }
  );

  const recaptchaData = await recaptchaResponse.json();
  return recaptchaData.success;
};
