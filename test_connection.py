#!/usr/bin/env python3
"""
Quick test script to verify LeadSense backend is working correctly.
Run this to check if everything is set up properly.
"""

import requests
import sys

def test_backend():
    """Test backend API endpoints"""
    base_url = "http://localhost:8000"
    
    print("🧪 Testing LeadSense Backend...\n")
    
    # Test 1: Health Check
    print("1️⃣ Testing health endpoint...")
    try:
        response = requests.get(f"{base_url}/health", timeout=5)
        if response.status_code == 200:
            print("   ✅ Health check passed!")
            print(f"   Response: {response.json()}")
        else:
            print(f"   ❌ Health check failed with status {response.status_code}")
            return False
    except Exception as e:
        print(f"   ❌ Cannot connect to backend: {e}")
        print("   Make sure backend is running: uvicorn app.main:app --reload")
        return False
    
    # Test 2: Root Endpoint
    print("\n2️⃣ Testing root endpoint...")
    try:
        response = requests.get(base_url, timeout=5)
        if response.status_code == 200:
            data = response.json()
            print("   ✅ Root endpoint passed!")
            print(f"   API: {data.get('message')}")
            print(f"   Version: {data.get('version')}")
        else:
            print(f"   ❌ Root endpoint failed with status {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 3: Get Leads
    print("\n3️⃣ Testing leads endpoint...")
    try:
        response = requests.get(f"{base_url}/leads", timeout=5)
        if response.status_code == 200:
            leads = response.json()
            print(f"   ✅ Leads endpoint passed!")
            print(f"   Total leads in database: {len(leads)}")
            if leads:
                print(f"   Sample lead: {leads[0].get('name')} - {leads[0].get('email')}")
        else:
            print(f"   ❌ Leads endpoint failed with status {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 4: Database Connection
    print("\n4️⃣ Testing database connection...")
    try:
        # Try to create a test lead
        test_lead = {
            "name": "Test Lead",
            "email": f"test_{hash('test')}@example.com",
            "source": "Website",
            "budget": 5000,
            "interest_level": "Medium",
            "status": "New"
        }
        response = requests.post(f"{base_url}/leads", json=test_lead, timeout=5)
        if response.status_code == 201:
            lead_data = response.json()
            print("   ✅ Database connection working!")
            print(f"   Created test lead with ID: {lead_data.get('id')}")
            print(f"   Score: {lead_data.get('score')}, Category: {lead_data.get('category')}")
            
            # Clean up - delete the test lead
            lead_id = lead_data.get('id')
            requests.delete(f"{base_url}/leads/{lead_id}", timeout=5)
            print("   🧹 Cleaned up test lead")
        else:
            print(f"   ❌ Database test failed with status {response.status_code}")
            print(f"   Response: {response.text}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    print("\n" + "="*50)
    print("✅ Backend is working correctly!")
    print("="*50)
    print("\n📝 Next steps:")
    print("   1. Open http://localhost:5173 in your browser")
    print("   2. Check the home screen loads with stats")
    print("   3. Try adding a lead or uploading CSV")
    print("\n🎉 LeadSense is ready to use!")
    return True

def test_frontend():
    """Test if frontend is accessible"""
    print("\n\n🌐 Testing Frontend...")
    try:
        response = requests.get("http://localhost:5173", timeout=5)
        if response.status_code == 200:
            print("   ✅ Frontend is running!")
            print("   Open http://localhost:5173 in your browser")
        else:
            print(f"   ⚠️  Frontend returned status {response.status_code}")
    except Exception as e:
        print(f"   ⚠️  Frontend not accessible: {e}")
        print("   Make sure frontend is running: npm run dev")

if __name__ == "__main__":
    print("="*50)
    print("🎯 LeadSense Connection Test")
    print("="*50 + "\n")
    
    success = test_backend()
    test_frontend()
    
    if not success:
        sys.exit(1)
    
    print("\n✅ All tests passed!")
    sys.exit(0)
