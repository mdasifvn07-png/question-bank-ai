from motor.motor_asyncio import AsyncIOMotorClient
import os

# These two variables will hold our connection once we connect
client = None
db = None

async def connect_db():
    # This function runs when the server starts up
    global client, db
    client = AsyncIOMotorClient(os.getenv("MONGODB_URL"))
    db = client[os.getenv("DATABASE_NAME")]
    print("✅ Connected to MongoDB successfully!")

async def close_db():
    # This function runs when the server shuts down
    if client:
        client.close()
        print("🔌 MongoDB connection closed.")

def get_db():
    # Other files call this to get the database object
    return db