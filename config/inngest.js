
import { Inngest } from "inngest";
import connectDB from "./db";

// Create a client to send and receive events
export const inngest = new Inngest({ id: "ecommercesite-next" });

export const syncUserCreation = inngest.createFunction(
    { id: "Sync-User-from-Clerk" },
    { event: "clerk/user.created" },
    async ({ event }) => {
        const { id, first_name, last_name, email_addresses, image_url } = event.data;

        const userData = {
            id: id,
            email: email_addresses[0]?.email_address || "",
            name: first_name + " " + last_name,
            lastName: last_name,
            avatar: image_url || "",
            image_url: image_url || "",
        }

        await connectDB();
        await User.create(userData);


    }
);

// ingest function to update user data in database when user is updated in clerk
export const syncUserUpdate = inngest.createFunction(
    { id: "Update-User-from-Clerk" },
    { event: "clerk/user.updated" },
    async ({ event }) => {
        const { id, first_name, last_name, email_addresses, image_url } = event.data;
        const userData = {
            email: email_addresses[0]?.email_address || "",
            name: first_name + " " + last_name,
            lastName: last_name,
            avatar: image_url || "",
            image_url: image_url || "",
        }

        await connectDB();
        await User.findByIdAndUpdate(id, userData);

    }
);

// ingest function to delete user from database when user is deleted in clerk
export const syncUserDeletion = inngest.createFunction(
    { id: "Delete-User-from-Clerk" },
    { event: "clerk/user.deleted" },
    async ({ event }) => {
        const { id } = event.data;
        await connectDB();
        await User.findByIdAndDelete(id);
    }
);