import express from "express";
import { storage } from "./storage";
import { insertEnrollmentSchema } from "@shared/schema";
import { z } from "zod";

const router = express.Router();

// Create a new enrollment
router.post("/", async (req, res) => {
  try {
    const enrollmentData = insertEnrollmentSchema.parse(req.body);
    
    // Check if user already enrolled
    const existingEnrollment = await storage.getEnrollmentByCourseAndUser(
      enrollmentData.courseId, 
      enrollmentData.userId
    );
    
    if (existingEnrollment) {
      return res.status(400).json({ message: "User already enrolled in this course" });
    }
    
    // Check if course exists and get price
    const course = await storage.getCourseById(enrollmentData.courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    
    // Check if user has enough currency
    const user = await storage.getUser(enrollmentData.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    if (course.price > 0 && user.currency < course.price) {
      return res.status(400).json({ message: "Insufficient currency" });
    }
    
    // Create enrollment
    const enrollment = await storage.createEnrollment(enrollmentData);
    
    // Deduct currency from user if course is not free
    if (course.price > 0) {
      await storage.updateUserCurrency(user.id, -course.price);
    }
    
    res.status(201).json(enrollment);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: error.errors });
    }
    res.status(500).json({ message: "Error creating enrollment" });
  }
});

// Update enrollment progress
router.put("/:id/progress", async (req, res) => {
  try {
    const enrollmentId = parseInt(req.params.id);
    const { progress } = req.body;
    
    if (typeof progress !== 'number' || progress < 0 || progress > 100) {
      return res.status(400).json({ message: "Progress must be a number between 0 and 100" });
    }
    
    const updatedEnrollment = await storage.updateEnrollmentProgress(enrollmentId, progress);
    
    if (!updatedEnrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }
    
    res.status(200).json(updatedEnrollment);
  } catch (error) {
    res.status(500).json({ message: "Error updating enrollment progress" });
  }
});

// Complete an enrollment
router.put("/:id/complete", async (req, res) => {
  try {
    const enrollmentId = parseInt(req.params.id);
    const updatedEnrollment = await storage.completeEnrollment(enrollmentId);
    
    if (!updatedEnrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }
    
    // Award currency to user for completing course
    const user = await storage.getUser(updatedEnrollment.userId);
    if (user) {
      await storage.updateUserCurrency(user.id, 100); // Award 100 currency for completion
    }
    
    res.status(200).json(updatedEnrollment);
  } catch (error) {
    res.status(500).json({ message: "Error completing enrollment" });
  }
});

export default router;
