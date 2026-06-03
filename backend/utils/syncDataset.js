import User from "../models/User.js";
import Project from "../models/Project.js";
import Issue from "../models/Issue.js";
import Comment from "../models/Comment.js";

/**
 * Normalize email to lowercase and trim
 */
const normalizeEmail = (email) => {
  return email.toLowerCase().trim();
};

/**
 * Normalize string fields
 */
const normalizeString = (str) => {
  if (typeof str !== "string") return str;
  return str.trim();
};

/**
 * Sync users from dataset to MongoDB
 */
export const syncUsers = async (usersData) => {
  try {
    let inserted = 0;
    let duplicates = 0;
    let rejected = 0;

    for (const userData of usersData) {
      try {
        // Normalize data
        const normalizedData = {
          userId: userData.userId?.trim(),
          name: normalizeString(userData.name),
          email: normalizeEmail(userData.email),
          role: userData.role?.toLowerCase(),
          department: normalizeString(userData.department),
          status: userData.status?.toLowerCase(),
        };

        // Check if user already exists
        const existingUser = await User.findOne({
          $or: [{ userId: normalizedData.userId }, { email: normalizedData.email }],
        });

        if (existingUser) {
          duplicates++;
          // Update existing user
          await User.updateOne(
            { _id: existingUser._id },
            { $set: normalizedData }
          );
        } else {
          // Create new user
          await User.create(normalizedData);
          inserted++;
        }
      } catch (err) {
        console.error(`Error syncing user ${userData.userId}:`, err.message);
        rejected++;
      }
    }

    return { inserted, duplicates, rejected };
  } catch (error) {
    console.error("Error in syncUsers:", error);
    throw error;
  }
};

/**
 * Sync projects from dataset to MongoDB
 */
export const syncProjects = async (projectsData, usersData) => {
  try {
    let inserted = 0;
    let duplicates = 0;
    let rejected = 0;

    // Create a map of userId to MongoDB _id
    const userMap = new Map();
    for (const user of usersData) {
      const dbUser = await User.findOne({ userId: user.userId });
      if (dbUser) {
        userMap.set(user.userId, dbUser._id);
      }
    }

    for (const projectData of projectsData) {
      try {
        const normalizedData = {
          projectId: projectData.projectId?.trim(),
          title: normalizeString(projectData.title),
          category: projectData.category ? normalizeString(projectData.category) : undefined,
          description: projectData.description
            ? normalizeString(projectData.description)
            : undefined,
          owner: projectData.owner ? userMap.get(projectData.owner) : undefined,
          members: projectData.members
            ? projectData.members
                .map((memberId) => userMap.get(memberId))
                .filter((id) => id)
            : [],
          status: projectData.status?.toLowerCase(),
          startDate: projectData.startDate ? new Date(projectData.startDate) : undefined,
        };

        // Check if project already exists
        const existingProject = await Project.findOne({
          projectId: normalizedData.projectId,
        });

        if (existingProject) {
          duplicates++;
          // Update existing project
          await Project.updateOne(
            { _id: existingProject._id },
            { $set: normalizedData }
          );
        } else {
          // Create new project
          await Project.create(normalizedData);
          inserted++;
        }
      } catch (err) {
        console.error(`Error syncing project ${projectData.projectId}:`, err.message);
        rejected++;
      }
    }

    return { inserted, duplicates, rejected };
  } catch (error) {
    console.error("Error in syncProjects:", error);
    throw error;
  }
};

/**
 * Sync issues from dataset to MongoDB
 */
export const syncIssues = async (issuesData, usersData, projectsData) => {
  try {
    let inserted = 0;
    let duplicates = 0;
    let rejected = 0;

    // Create maps for userId and projectId to MongoDB _id
    const userMap = new Map();
    for (const user of usersData) {
      const dbUser = await User.findOne({ userId: user.userId });
      if (dbUser) {
        userMap.set(user.userId, dbUser._id);
      }
    }

    const projectMap = new Map();
    for (const project of projectsData) {
      const dbProject = await Project.findOne({ projectId: project.projectId });
      if (dbProject) {
        projectMap.set(project.projectId, dbProject._id);
      }
    }

    for (const issueData of issuesData) {
      try {
        const normalizedData = {
          issueId: issueData.issueId?.trim(),
          title: normalizeString(issueData.title),
          description: issueData.description ? normalizeString(issueData.description) : undefined,
          projectId: projectMap.get(issueData.projectId),
          assignedTo: issueData.assignedTo ? userMap.get(issueData.assignedTo) : undefined,
          reportedBy: issueData.reportedBy ? userMap.get(issueData.reportedBy) : undefined,
          priority: issueData.priority?.toLowerCase(),
          severity: issueData.severity?.toLowerCase(),
          status: issueData.status?.toLowerCase(),
        };

        // Skip if project not found
        if (!normalizedData.projectId) {
          rejected++;
          continue;
        }

        // Check if issue already exists
        const existingIssue = await Issue.findOne({
          issueId: normalizedData.issueId,
        });

        if (existingIssue) {
          duplicates++;
          // Update existing issue
          await Issue.updateOne(
            { _id: existingIssue._id },
            { $set: normalizedData }
          );
        } else {
          // Create new issue
          await Issue.create(normalizedData);
          inserted++;
        }
      } catch (err) {
        console.error(`Error syncing issue ${issueData.issueId}:`, err.message);
        rejected++;
      }
    }

    return { inserted, duplicates, rejected };
  } catch (error) {
    console.error("Error in syncIssues:", error);
    throw error;
  }
};

/**
 * Sync comments from dataset to MongoDB
 */
export const syncComments = async (commentsData, usersData, issuesData) => {
  try {
    let inserted = 0;
    let duplicates = 0;
    let rejected = 0;

    // Create maps for userId and issueId to MongoDB _id
    const userMap = new Map();
    for (const user of usersData) {
      const dbUser = await User.findOne({ userId: user.userId });
      if (dbUser) {
        userMap.set(user.userId, dbUser._id);
      }
    }

    const issueMap = new Map();
    for (const issue of issuesData) {
      const dbIssue = await Issue.findOne({ issueId: issue.issueId });
      if (dbIssue) {
        issueMap.set(issue.issueId, dbIssue._id);
      }
    }

    for (const commentData of commentsData) {
      try {
        const normalizedData = {
          commentId: commentData.commentId?.trim(),
          issueId: issueMap.get(commentData.issueId),
          userId: commentData.userId ? userMap.get(commentData.userId) : undefined,
          message: normalizeString(commentData.message),
          createdAt: commentData.createdAt ? new Date(commentData.createdAt) : new Date(),
        };

        // Skip if issue or user not found
        if (!normalizedData.issueId || !normalizedData.userId) {
          rejected++;
          continue;
        }

        // Check if comment already exists
        const existingComment = await Comment.findOne({
          commentId: normalizedData.commentId,
        });

        if (existingComment) {
          duplicates++;
          // Update existing comment
          await Comment.updateOne(
            { _id: existingComment._id },
            { $set: normalizedData }
          );
        } else {
          // Create new comment
          await Comment.create(normalizedData);
          inserted++;
        }
      } catch (err) {
        console.error(`Error syncing comment ${commentData.commentId}:`, err.message);
        rejected++;
      }
    }

    return { inserted, duplicates, rejected };
  } catch (error) {
    console.error("Error in syncComments:", error);
    throw error;
  }
};

/**
 * Sync entire dataset to MongoDB
 */
export const syncDataset = async (dataset) => {
  try {
    const results = {
      users: { inserted: 0, duplicates: 0, rejected: 0 },
      projects: { inserted: 0, duplicates: 0, rejected: 0 },
      issues: { inserted: 0, duplicates: 0, rejected: 0 },
      comments: { inserted: 0, duplicates: 0, rejected: 0 },
    };

    // Sync in order of dependencies
    if (dataset.data.users) {
      results.users = await syncUsers(dataset.data.users);
      console.log(`Users synced: inserted=${results.users.inserted}, duplicates=${results.users.duplicates}, rejected=${results.users.rejected}`);
    }

    if (dataset.data.projects) {
      results.projects = await syncProjects(dataset.data.projects, dataset.data.users);
      console.log(`Projects synced: inserted=${results.projects.inserted}, duplicates=${results.projects.duplicates}, rejected=${results.projects.rejected}`);
    }

    if (dataset.data.issues) {
      results.issues = await syncIssues(dataset.data.issues, dataset.data.users, dataset.data.projects);
      console.log(`Issues synced: inserted=${results.issues.inserted}, duplicates=${results.issues.duplicates}, rejected=${results.issues.rejected}`);
    }

    if (dataset.data.comments) {
      results.comments = await syncComments(dataset.data.comments, dataset.data.users, dataset.data.issues);
      console.log(`Comments synced: inserted=${results.comments.inserted}, duplicates=${results.comments.duplicates}, rejected=${results.comments.rejected}`);
    }

    // Calculate totals
    const totalFetched =
      dataset.data.users.length +
      dataset.data.projects.length +
      dataset.data.issues.length +
      dataset.data.comments.length;

    const totalInserted =
      results.users.inserted +
      results.projects.inserted +
      results.issues.inserted +
      results.comments.inserted;

    const totalDuplicates =
      results.users.duplicates +
      results.projects.duplicates +
      results.issues.duplicates +
      results.comments.duplicates;

    const totalRejected =
      results.users.rejected +
      results.projects.rejected +
      results.issues.rejected +
      results.comments.rejected;

    return {
      totalFetched,
      inserted: totalInserted,
      duplicates: totalDuplicates,
      rejected: totalRejected,
      details: results,
    };
  } catch (error) {
    console.error("Error in syncDataset:", error);
    throw error;
  }
};
