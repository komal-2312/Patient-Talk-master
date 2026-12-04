const FEEDBACK = require("../models/feedback");
const FEEDBACK_RESPONSE = require("../models/FeedbackResponses");
const HOSPITAL_DETAILS = require("../models/HOSPITAL_DETAILS");
const { verifyFeedbackAccessToken } = require("../helpers/feedbackmailaccesstoken");
const { logFeedbackSubmission, logError } = require("../helpers/logger");
const { analyzeComplaint } = require("../helpers/aiComplaintAnalyzer");
const nodemailer = require('nodemailer'); //TEMP
const { log } = require("console");

// ── Lightweight keyword dictionary, fallback before real ML ──
const CLEANLINESS_KEYWORDS = ["dirty", "clean", "cleaning", "cleaned", "unclean", "smell", "smelly", "stink", "stinking", "foul", "odour", "odor", "trash", "garbage", "waste", "dustbin", "dust", "dusty", "washroom", "toilet", "bathroom", "restroom", "urinal", "hygiene", "unhygienic", "mess", "messy", "floor", "stain", "stained", "bedsheet", "linen", "pillow", "cockroach", "rat", "mosquito", "insect", "flies", "spit", "mop", "soap", "sanitizer"];
const EMERGENCY_KEYWORDS = ["emergency", "urgent", "accident", "injury", "injured", "bleeding", "blood loss", "pain", "chest pain", "ambulance", "critical", "er", "casualty", "trauma", "unconscious", "fainted", "heart attack", "stroke", "breathing", "breathless", "burn", "fracture", "snake bite", "poison", "seizure", "stretcher"];
const PHARMACY_KEYWORDS = ["medicine", "medication", "pharmacy", "pharmacist", "drug", "prescription", "tablet", "pills", "dose", "syrup", "capsule", "chemist", "out of stock", "expired", "ointment", "inhaler", "insulin", "generic"];
const BILLING_KEYWORDS = ["bill", "billing", "payment", "pay", "paid", "charge", "charged", "invoice", "refund", "money", "overcharged", "insurance", "cost", "price", "fee", "fees", "receipt", "cashless", "deposit", "discount", "cash", "card", "upi", "claim", "tpa", "estimate", "amount"];
const OPD_KEYWORDS = ["opd", "outpatient", "appointment", "consultation", "consult", "doctor", "checkup", "waiting", "wait", "token", "queue", "registration", "follow up", "specialist", "physician", "diagnosis", "fever", "cough"];
const LAB_KEYWORDS = ["lab", "laboratory", "pathology", "blood test", "sample", "report", "urine", "test result"];
const RADIOLOGY_KEYWORDS = ["radiology", "x-ray", "xray", "mri", "ct scan", "scan", "ultrasound", "sonography"];
const RECEPTION_KEYWORDS = ["reception", "receptionist", "front desk", "enquiry", "inquiry", "registration", "token", "admission"];
const FOOD_KEYWORDS = ["food", "meal", "canteen", "cafeteria", "tea", "coffee", "breakfast", "lunch", "dinner", "snacks"];
const NURSING_KEYWORDS = ["nurse", "nursing", "sister", "injection", "drip", "saline", "dressing", "call bell", "bp"];
const SECURITY_KEYWORDS = ["security", "guard", "parking", "vehicle", "theft", "stolen", "lost"];
const MAINTENANCE_KEYWORDS = ["ac", "fan", "light", "lift", "elevator", "broken", "leak", "leaking", "plumbing", "electricity", "power cut", "wifi", "tv", "water supply", "wheelchair"];
const ICU_KEYWORDS = ["icu", "ventilator", "oxygen", "monitor", "intensive care"];
const WARD_KEYWORDS = ["ward", "bed", "admitted", "room", "discharge", "visitor", "visiting hours"];

// Keys are department (form) names in lowercase. A form gets the keywords of
// every key that appears as a whole word in its name, e.g. "Pharmacy Dept" → pharmacy.
const DEPARTMENT_KEYWORDS = {
  cleanliness: CLEANLINESS_KEYWORDS, hygiene: CLEANLINESS_KEYWORDS, hygine: CLEANLINESS_KEYWORDS, housekeeping: CLEANLINESS_KEYWORDS, sanitation: CLEANLINESS_KEYWORDS,
  "emergency department": EMERGENCY_KEYWORDS, emergency: EMERGENCY_KEYWORDS, casualty: EMERGENCY_KEYWORDS, trauma: EMERGENCY_KEYWORDS,
  pharmacy: PHARMACY_KEYWORDS, medical: PHARMACY_KEYWORDS, chemist: PHARMACY_KEYWORDS,
  billing: BILLING_KEYWORDS, accounts: BILLING_KEYWORDS, cashier: BILLING_KEYWORDS, insurance: BILLING_KEYWORDS,
  "outpatient department": OPD_KEYWORDS, outpatient: OPD_KEYWORDS, opd: OPD_KEYWORDS, consultation: OPD_KEYWORDS,
  laboratory: LAB_KEYWORDS, lab: LAB_KEYWORDS, pathology: LAB_KEYWORDS,
  radiology: RADIOLOGY_KEYWORDS, imaging: RADIOLOGY_KEYWORDS,
  reception: RECEPTION_KEYWORDS, "front desk": RECEPTION_KEYWORDS, admission: RECEPTION_KEYWORDS,
  cafeteria: FOOD_KEYWORDS, canteen: FOOD_KEYWORDS, food: FOOD_KEYWORDS, kitchen: FOOD_KEYWORDS,
  nursing: NURSING_KEYWORDS,
  security: SECURITY_KEYWORDS, parking: SECURITY_KEYWORDS,
  maintenance: MAINTENANCE_KEYWORDS, facilities: MAINTENANCE_KEYWORDS, infrastructure: MAINTENANCE_KEYWORDS,
  icu: ICU_KEYWORDS, "intensive care": ICU_KEYWORDS,
  ward: WARD_KEYWORDS, ipd: WARD_KEYWORDS, inpatient: WARD_KEYWORDS,
  others: [],
};

// Forms with these names are never scored; they are suggested only when nothing else matches
const OTHERS_FORM_NAMES = new Set(["others", "other", "others department", "other department", "general", "miscellaneous"]);

// Whole-word match (plural-aware) so "er" does not match "water" and "rat" does not match "rate"
function containsKeyword(text, keyword) {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}(?:s|es)?\\b`, "i").test(text);
}

function extractKeywordsFromQuestions(questions) {
  if (!Array.isArray(questions)) return [];
  // Common words from typical form questions ("Describe your issue in detail") that say nothing about the department
  const stopWords = new Set(["the", "a", "an", "is", "of", "for", "and", "to", "your", "you", "in", "on", "with", "was", "were", "did", "how",
    "are", "our", "this", "that", "there", "any", "all", "does", "what", "when", "where", "who", "which", "why", "would", "could", "please",
    "describe", "detail", "details", "issue", "issues", "problem", "specify", "type", "occur", "occurred", "serious", "rate", "rating",
    "long", "today", "visit", "visited", "experience", "overall", "hospital", "feedback", "quickly", "properly", "helpful", "smooth",
    "process", "take", "took", "get", "got", "see", "seeing", "before", "after", "about", "receive", "received", "available",
    "immediately", "interaction", "behavior", "behaviour", "staff", "time", "explained"]);
  const words = new Set();
  questions.forEach(q => {
    if (!q.text) return;
    q.text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(w => w.length > 2 && !stopWords.has(w))
      .forEach(w => words.add(w));
  });
  return Array.from(words);
}

function scoreDepartment(complaintText, feedbackName, questions) {
  const text = complaintText.toLowerCase();
  const name = feedbackName.toLowerCase().trim();

  const hardcoded = Object.keys(DEPARTMENT_KEYWORDS)
    .filter(key => containsKeyword(name, key))
    .flatMap(key => DEPARTMENT_KEYWORDS[key]);
  const derived = extractKeywordsFromQuestions(questions);
  const allKeywords = new Set([...hardcoded, ...derived]);

  let score = 0;
  allKeywords.forEach(kw => {
    if (containsKeyword(text, kw)) score += 1;
  });
  return score;
}

async function getFeedbackByIdforUser(req, res) {
    const feedback = await FEEDBACK.findOne({
        _id: req.params.id,
        isDeleted: false,
    }).select("+feedback_name +questions +logo_png +hospitalId +adminColor +userColor +isActive");

    if (!feedback) {
        return res.status(404).json({
            success: false,
            message: "Feedback form not found",
        });
    }

    if (!feedback.isActive) {
        return res.status(404).json({
            success: false,
            message: "Feedback form closed",
            hospitalId: feedback.hospitalId
        });
    }

    res.status(200).json({
        success: true,
        data: feedback,
    });
}

async function submitFeedbackForUser(req, res) {
    try {

        const feedbackId = req.params.id;
        const responses = JSON.parse(req.body.responses); // multipart
        const feedback = await FEEDBACK.findOne({
            _id: feedbackId,
            isActive: true,
            isDeleted: false,
        });

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: "Feedback closed or not found",
            });
        }

        // Map uploaded files by fieldname.
        // Images are stored in MongoDB as a data URI so they survive restarts of
        // hosts with a temporary disk; audio/video (and oversized images) stay on disk.
        const fs = require("fs");
        const MAX_DB_IMAGE_BYTES = 3 * 1024 * 1024;
        const fileMap = {};
        for (const file of req.files || []) {
            if (file.mimetype.startsWith("image/") && file.size <= MAX_DB_IMAGE_BYTES) {
                const base64 = fs.readFileSync(file.path).toString("base64");
                fileMap[file.fieldname] = `data:${file.mimetype};base64,${base64}`;
                fs.unlink(file.path, () => {}); // temp disk copy no longer needed
            } else {
                fileMap[file.fieldname] = `/uploads/${file.destination.split("uploads/")[1]}/${file.filename}`;
            }
        }

        const formattedResponses = responses.map((r) => {
            const qMatch = feedback.questions.find((quest) => String(quest._id) === String(r.questionId));
            return {
                questionId: r.questionId,
                questionText: qMatch ? qMatch.text : "Unknown Question",
                answerType: r.answerType,
                answerText: r.answerText || null,
                ratingValue: r.ratingValue || null,
                mediaUrl: fileMap[r.fileKey] || null,
            };
        });
        const complaintText = formattedResponses.map(r => r.answerText).filter(Boolean).join(" ");
        const aiResult = await analyzeComplaint(complaintText);
        console.log("AI Result:", aiResult);
        const crypto = require("crypto");
        const token = crypto.randomBytes(32).toString("hex");
        const complaintId = `CMP-${Date.now()}`;
        const tokenExpiry = new Date();
        tokenExpiry.setDate(tokenExpiry.getDate() + 7); // valid for 7 days
        await FEEDBACK_RESPONSE.create({feedbackId: feedback._id,
    hospitalId: feedback.hospitalId,
    complaintId: complaintId,

    status: "Pending",
    departmentAssigned: feedback.feedback_name,
    priority: "Medium",

    responses: formattedResponses,

    aiPrediction: aiResult.prediction,
    aiConfidence: aiResult.confidence,
    aiReason: aiResult.reason,

    isValidComplaint:
        aiResult.prediction !== "Spam",

    accessToken: token,
    tokenExpiresAt: tokenExpiry,
});
        logFeedbackSubmission({ feedbackId: feedback._id, hospitalId: feedback.hospitalId });

        return res.status(200).json({
            success: true,
            message: "Thank you for your feedback",
            complaintId,
            status: "Pending",
        });
    } catch (err) {
        console.error(err);
        logError({ message: err.message, stack: err.stack, context: "submitFeedbackForUser" });
        return res.status(500).json({ success: false });
    }
}

async function getHospitalAllFeedbackByIdforUser(req, res) {
    try {
        const feedbacks = await FEEDBACK.find({
            hospitalId: req.params.id,
            isActive: true,
            isDeleted: false,
        });

        if (!feedbacks || feedbacks.length === 0) {
            return res.status(415).json({
                success: false,
                message: "No active feedback forms found for this hospital",
            });
        }


        return res.status(200).json({
            success: true,
            data: feedbacks,
        });
    } catch (err) {
        console.error("Error fetching hospital feedbacks:", err);
        logError({ message: err.message, stack: err.stack, context: "getHospitalAllFeedbackByIdforUser" });
        return res.status(500).json({ message: "Server error" });
    }
}

async function suggestDepartmentForUser(req, res) {
    try {
        const { id } = req.params;
        const { text } = req.query;

        if (!text || !text.trim() || text.trim().length < 3) {
            return res.status(200).json({ success: true, data: [] });
        }

        const feedbacks = await FEEDBACK.find({
            hospitalId: id,
            isActive: true,
            isDeleted: false,
        }).select("feedback_name questions logo_png");

        const isOthersForm = f => OTHERS_FORM_NAMES.has(f.feedback_name.toLowerCase().trim());
        const othersForm = feedbacks.find(isOthersForm);

        const scored = feedbacks.filter(f => !isOthersForm(f)).map(f => ({
            feedbackId: f._id,
            feedback_name: f.feedback_name,
            logo_png: f.logo_png,
            score: scoreDepartment(text, f.feedback_name, f.questions),
        }));

        scored.sort((a, b) => b.score - a.score);

        const matches = scored.filter(s => s.score > 0);

        // No department matched → suggest the hospital's "Others" form, if it has one
        if (matches.length === 0 && othersForm) {
            return res.status(200).json({
                success: true,
                data: [{ feedbackId: othersForm._id, feedback_name: othersForm.feedback_name, logo_png: othersForm.logo_png, score: 0 }],
                topMatch: othersForm._id,
                fallback: true,
            });
        }

        return res.status(200).json({
            success: true,
            data: matches,
            topMatch: matches.length > 0 ? matches[0].feedbackId : null,
        });
    } catch (err) {
        console.error("Error suggesting department:", err);
        logError({ message: err.message, stack: err.stack, context: "suggestDepartmentForUser" });
        return res.status(500).json({ success: false, message: "Server error" });
    }
}

async function getHospitalProfileForUser(req, res) {
    try {
        const hospitalProfile = await HOSPITAL_DETAILS.findById(req.params.id).select("+hospital_logo +hospital_name +adminColor +userColor");
        if (!hospitalProfile) {
            return res.status(404).json({ success: false, message: "Hospital profile not found" });
        }
        if (!hospitalProfile.hospital_name) {
            hospitalProfile.hospital_name = "Your Hospital Name";
        }
        if (!hospitalProfile.hospital_logo) {
            hospitalProfile.hospital_logo = "https://via.placeholder.com/150?text=Hospital+Logo";
        }
        let logoBase64 = null;

        if (hospitalProfile.hospital_logo?.data) {
            const buffer = hospitalProfile.hospital_logo.data;
            const mime = hospitalProfile.hospital_logo.contentType || "image/png";

            logoBase64 = `data:${mime};base64,${buffer.toString("base64")}`;
        }
        return res.json({
            success: true,
            data: { hospital_name: hospitalProfile.hospital_name, hospital_logo: logoBase64, adminColor: hospitalProfile.adminColor, userColor: hospitalProfile.userColor },
        });
    } catch (err) {
        console.error("Error fetching hospital profile:", err);
        logError({ message: err.message, stack: err.stack, context: "getHospitalProfileForUser" });
        return res.status(500).json({ message: "Server error" });

    }
}

async function getFeedbackResponseByToken(req, res) {
    try {
        const { token } = req.params;

        const response = await FEEDBACK_RESPONSE.findOne({
            accessToken: token,
            isDeleted: false,
            tokenExpiresAt: { $gt: new Date() }, // check token validity
        }).populate("hospitalId", "adminColor userColor hospital_name hospital_logo")
          .populate("feedbackId", "feedback_name questions");

        if (!response) {
            return res.status(410).json({
                success: false,
                message: "Link expired or invalid",
            });
        }

        return res.json({
            success: true,
            data: response,
        });
    } catch (err) {
        console.error(err);
        logError({ message: err.message, stack: err.stack, context: "getFeedbackResponseByToken" });
        return res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
}

async function trackComplaintById(req, res) {
    try {

        const { complaintId } = req.params;

        const complaint = await FEEDBACK_RESPONSE.findOne({
            complaintId,
            isDeleted: false,
        })
        .populate("feedbackId", "feedback_name")
        .populate("hospitalId", "hospital_name");

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found",
            });
        }

        return res.status(200).json({
            success: true,

            data: {
                complaintId: complaint.complaintId,

                status: complaint.status,

                department: complaint.departmentAssigned,

                adminRemarks: complaint.adminRemarks,

                priority: complaint.priority,

                submittedAt: complaint.createdAt,

                hospitalName: complaint.hospitalId?.hospital_name,

                feedbackForm: complaint.feedbackId?.feedback_name,
            },
        });

    } catch (err) {

        console.error(err);

        logError({
            message: err.message,
            stack: err.stack,
            context: "trackComplaintById",
        });

        return res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
}

module.exports = { getFeedbackByIdforUser, submitFeedbackForUser, getHospitalAllFeedbackByIdforUser, getHospitalProfileForUser, getFeedbackResponseByToken, trackComplaintById, suggestDepartmentForUser };