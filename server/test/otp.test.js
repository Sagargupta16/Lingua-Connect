const { describe, it, mock } = require("node:test");
const assert = require("node:assert/strict");
const nodemailer = require("nodemailer");
const Otp = require("../models/Otp");
const {
   setupDatabase,
   createStudent,
   api,
   randomPassword,
} = require("./helpers");

setupDatabase();

// No mail leaves the test: the transport only records what it was given.
const sent = [];
mock.method(nodemailer, "createTransport", () => ({
   sendMail: async (mail) => {
      sent.push(mail);
      return { messageId: "test" };
   },
}));

const EMAIL = "otp@example.test";
const requestCode = () => api().post("/auth/verify-email").send({ email: EMAIL });
const check = (otp) => api().post("/auth/verify-otp").send({ email: EMAIL, otp });
// What two parallel verify-email calls can leave behind.
const twoRows = async () => {
   await Otp.create({ email: EMAIL, otp: "AAAA2222" });
   await new Promise((resolve) => setTimeout(resolve, 5));
   await Otp.create({ email: EMAIL, otp: "BBBB3333" });
};

describe("otp", () => {
   it("checks the newest code when two rows exist", async () => {
      await createStudent({ email: EMAIL });
      await twoRows();
      assert.equal((await check("BBBB3333")).status, 200);
   });

   it("replaces every earlier row when a new code is requested", async () => {
      await createStudent({ email: EMAIL });
      await twoRows();
      assert.equal((await requestCode()).status, 200);
      const rows = await Otp.find({ email: EMAIL });
      assert.equal(rows.length, 1);
      assert.ok(sent.at(-1).text.includes(rows[0].otp));
   });

   it("leaves no usable code behind after a password reset", async () => {
      await createStudent({ email: EMAIL });
      await twoRows();
      const reset = await api()
         .post("/auth/reset-password")
         .send({ email: EMAIL, otp: "BBBB3333", newPassword: randomPassword() });
      assert.equal(reset.status, 200);
      assert.equal(await Otp.countDocuments({ email: EMAIL }), 0);
   });
});
