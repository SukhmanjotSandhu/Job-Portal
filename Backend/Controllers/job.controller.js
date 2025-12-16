import { Job } from "../models/job.model.js";

export const postJob = async (req, res) => {
    try {
        const { title, description, requirements, location, salary,experience, jobType, position, companyId } = req.body;
        const userId = req.id;

        if (!title || !description || !location || !salary || !experience || !jobType || !position || !companyId) {
            return res.status(400).json({
                message: "All required fields must be provided.",
                success: false
            });
        }
        const job = await Job.create({
            title,
            description,
            requirements: requirements.split(","),
            location,
            salary:Number(salary),
            experienceLevel:experience,
            jobType,
            position,
            company: companyId,
            createdBy: userId
        });
        return res.status(201).json({
            message: "Job posted successfully.",
            success: true,
            job
        });
    } catch (error) {
        console.error("Error posting job:", error);
        return res.status(500).json({
            message: "Internal server error.",
            success: false
        });
    }
}

export const getAllJobs = async (req, res) => {
    try {
        const keyword = req.query.keyword || "";
        const query = {
            $or: [
            {title: { $regex: keyword, $options: "i" }},
            {description: { $regex: keyword, $options: "i" }}
            ]
        };
        const jobs = await Job.find(query).populate({path: 'company'}).sort({createdAt: -1});
        if(!jobs){
            return res.status(404).json({
                message: "No jobs found.",
                success: false
            });
        }
        return res.status(200).json({
            success: true,
            jobs
        });
        
    }
    catch (error) {
        console.error("Error fetching jobs:", error);
        return res.status(500).json({   
            message: "Internal server error.",
            success: false
        });
    }
}

export const getJobById = async (req, res) => {
    try {
        const jobId = req.params.id;
        const job = await Job.findById(jobId);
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
        console.error("Error fetching job:", error);
        return res.status(500).json({
            message: "Internal server error.",
            success: false
        });
    }
}

export const getAdminJobs = async (req, res) => {
    try {
        const adminId = req.id;
        const jobs = await Job.find({ createdBy: adminId });
        if(!jobs){
            return res.status(404).json({
                message: "No jobs found for this admin.",
                success: false
            });
        }
        return res.status(200).json({
            success: true,
            jobs
        });
    }
    catch (error) {
        console.error("Error fetching admin jobs:", error);
        return res.status(500).json({
            message: "Internal server error.",
            success: false
        });
    }
}