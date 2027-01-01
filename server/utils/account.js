const Student = require("../models/Student");
const Tutor = require("../models/Tutor");

// Students and tutors share one login by email, but each collection has its
// own unique index, so a change of email has to look at both.
const emailTaken = async (email, ownId) => {
   const filter = { email: String(email), _id: { $ne: ownId } };
   return Boolean(
      (await Student.exists(filter)) || (await Tutor.exists(filter)),
   );
};

module.exports = { emailTaken };
