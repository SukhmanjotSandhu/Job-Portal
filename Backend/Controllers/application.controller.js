import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";

export const applyJob = async (req, res) => {
    try {
        const jobId = req.params.id;
        const userId = req.id;
        if(!jobId || !userId){
            return res.status(400).json({
                message: "Job ID and User ID are required.",
                success: false
            });
        }
        //check if already applied for the job
        const existingApplication = await Application.findOne({ job: jobId, applicant: userId });
        if(existingApplication){
            return res.status(400).json({
                message: "You have already applied for this job.",
                success: false
            });
        }

        //check if job exists
        const job = await Job.findById(jobId);
        if(!job){
            return res.status(404).json({
                message: "Job not found.",
                success: false
            });
        }

        //create a new application
        const application = await Application.create({
            job: jobId,
            applicant: userId
        });
        job.applications.push(application._id);
        await job.save();

        return res.status(201).json({
            message: "Job application submitted successfully.",
            success: true,
            application
        });
    } catch (error) {
        console.error("Error applying for job:", error);
        return res.status(500).json({
            message: "Internal server error.",
            success: false
        });
    }
}

export const getAppliedJobs = async (req, res) => {
    try {
        const userId = req.id;
        const applications = await Application.find({ applicant: userId }).sort({createdAt:-1}).populate({
            path:'job',
            options:{sort:{createdAt:-1}},
            populate:{path:'company'}
        })
        if(!applications){
            return res.status(404).json({
                message: "No applied jobs found.",
                success: false
            });
        }
        return res.status(200).json({
            message: "Applied jobs fetched successfully.",
            success: true,
            applications
        });
    }
    catch (error) {
        console.error("Error fetching applied jobs:", error);
        return res.status(500).json({
            message: "Internal server error.",
            success: false
        });
    }
}
//get applicants for a job so that admin can review them
export const getApplicants = async (req, res) => {
    try {
        const jobId = req.params.id;
        const job = await Job.findById(jobId).populate({
            path: 'applications',
            options: { sort: { createdAt: -1 } },
            populate: { path: 'applicant' }
        });
        if(!job){
            return res.status(404).json({
                message: "Job not found.",
                success: false
            });
        }
        return res.status(200).json({
            success: true,
            job
        });
    }
    catch (error) {
        console.error("Error fetching applicants:", error);
        return res.status(500).json({
            message: "Internal server error.",
            success: false
        });
    }
}

export const updateApplicationStatus = async (req, res) => {
    try {
        const {status} = req.body;
        const applicationId = req.params.id;
        if(!status){
            return res.status(400).json({
                message: "Status is required.",
                success: false
            });
        }

        //find application by applicantId
        const application = await Application.findOne({_id:applicationId})
        if(!application){
            return res.status(404).json({
                message: "Application not found.",
                success: false
            });
        }
        //update status
        application.status = status.toLowerCase();
        await application.save();

        return res.status(200).json({
            message: "Application status updated successfully.",
            success: true,
            application
        });
    }
    catch (error) {
        console.error("Error updating application status:", error);
        return res.status(500).json({
            message: "Internal server error.",
            success: false
        });
    }
}
