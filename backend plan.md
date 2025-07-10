## **Backend Documentation: Integrating Anthropic Citations API for Research Assistant Pro**

This document outlines the design and implementation details for the backend service required to fully integrate the Anthropic Citations API with the Research Assistant Pro frontend. This backend is crucial for enabling accurate PDF highlighting and robust, cited AI responses, overcoming the limitations of client-side browser environments.

### **1\. The Importance of Anthropic Citations API**

The Anthropic Citations API is a powerful feature that enhances the trustworthiness, transparency, and utility of LLM-powered applications. For Research Assistant Pro, its importance cannot be overstated:

* **Accuracy and Verifiability:** Unlike generic LLM responses, Anthropic's citations provide direct links to the source material (e.g., specific page numbers in a PDF). This allows users to verify the information, crucial for academic and professional research.  
* **Building Trust:** By transparently showing where information originates, the application fosters user trust. Researchers can confidently rely on the AI's answers knowing they are grounded in provided documents.  
* **Reduced Hallucinations:** Citations help mitigate LLM "hallucinations" by constraining the model's responses to information it can directly attribute to a source.  
* **Enhanced User Experience:** The ability to click a citation and immediately jump to the relevant section and highlighted text within the source PDF transforms the research process, making it highly efficient and intuitive.  
* **Scalability:** The API handles the complex task of identifying and linking relevant text segments, allowing the application to scale without requiring manual annotation or complex prompt engineering for citation generation.

Without a backend, the full potential of these citation types, especially PDF page-level citations and highlighting, cannot be realized due to browser security models and the computational demands of PDF processing.

### **2\. Backend Architecture Overview (Python Recommendation)**

For robust PDF processing and ease of integration with Anthropic's capabilities, a Python backend is highly recommended.

* **Framework:** FastAPI (or Flask) for building RESTful API endpoints.  
* **PDF Processing:** PyMuPDF (library fitz) for efficient PDF parsing, text extraction, and annotation.  
* **LLM Interaction:** anthropic Python SDK for communicating with the Anthropic API.  
* **File Storage:** A secure and scalable solution for storing original and highlighted PDFs (e.g., local disk for development, cloud storage like Google Cloud Storage or AWS S3 for production).

graph TD  
    A\[React Frontend\] \--\> B(Backend API)  
    B \--\> C{Anthropic API}  
    B \--\> D\[PDF Storage\]  
    B \--\> E\[PyMuPDF for PDF Processing\]  
    C \-- Citations (page\_location) \--\> B  
    D \-- Read/Write PDFs \--\> B  
    E \-- Highlighted PDF \--\> D  
    D \-- Serve PDF URL \--\> A  
    B \-- AI Response & Citation Data \--\> A

### **3\. Key Backend API Endpoints**

The backend will expose several RESTful API endpoints for the frontend to interact with.

#### **3.1. POST /api/documents/upload**

* **Description:** Handles the upload of PDF documents, sends them to the Anthropic API for initial processing, and prepares them for citation and highlighting.  
* **Input:** multipart/form-data containing the PDF file.  
  * file: The PDF file itself.  
* **Process:**  
  1. **Receive File:** Accept the uploaded PDF file.  
  2. **Save Original:** Store the original PDF in a designated original\_pdfs/ directory (or cloud storage). Generate a unique ID for this document.  
  3. **Base64 Encode:** Read the PDF content and encode it in Base64 for transmission to the Anthropic API.  
  4. **Anthropic API Call:**  
     * Construct a message to claude-3-5-sonnet-latest (or haiku-latest).  
     * Include the PDF as a document content block with source.type: "base64", media\_type: "application/pdf", and citations: {"enabled": True}.  
     * Example Anthropic content structure for PDF input:  
       \[  
         {  
           "type": "document",  
           "source": {  
             "type": "base64",  
             "media\_type": "application/pdf",  
             "data": "base64\_encoded\_pdf\_string"  
           },  
           "title": "Your Document Title",  
           "citations": {"enabled": true}  
         },  
         {  
           "type": "text",  
           "text": "Please process this document for citations."  
         }  
       \]

     * (Optional but recommended) Include a general prompt to encourage the model to process the document for information relevant to future queries.  
  5. **Store Document Metadata:** Save metadata about the document (ID, original filename, path to original PDF, etc.) in a database (e.g., Firestore, PostgreSQL).  
  6. **Initial Response (Optional):** The Anthropic API call for initial processing might not return citations immediately. This endpoint's primary role is to ingest the document.  
* **Output:** application/json  
  * document\_id: Unique ID of the uploaded document.  
  * filename: Original filename.  
  * message: Confirmation of successful upload.  
  * (Optional) Basic metadata extracted or confirmed.

#### **3.2. POST /api/chat**

* **Description:** Handles user chat queries, sends them to the Anthropic API along with relevant document context, and returns cited AI responses.  
* **Input:** application/json  
  * question: The user's query string.  
  * document\_ids: An array of document IDs (from /api/documents/upload) to ground the response.  
  * chat\_history: (Optional) Previous turns of the conversation for context.  
* **Process:**  
  1. **Retrieve Documents:** Fetch the actual content (or references to it) for the document\_ids from your storage.  
  2. **Prepare Anthropic Content:** Construct the messages array for the Anthropic API. This is where you'll include the document content blocks for grounding.  
     * For each document, you'd send its content (either as text/plain if it was a text document, or application/pdf if it's a PDF, requiring base64 encoding again if not already in memory).  
     * Crucially, set citations: {"enabled": True} for each document you want cited.  
     * Include the user's question and the chat\_history.  
  3. **Call Anthropic API:** Send the prepared messages to claude-3-5-sonnet-latest.  
  4. **Parse Response:** Extract the AI's text response and the structured citations array from the Anthropic API's response.content blocks.  
     * Pay close attention to citation.type (e.g., page\_location, char\_location).  
     * For page\_location citations, extract cited\_text, document\_title, start\_page\_number, end\_page\_number.  
  5. **Store Chat History:** (Optional but recommended for persistence) Save the conversation turn, including the AI's response and citations, to your database.  
* **Output:** application/json  
  * assistant\_response: The AI's generated text.  
  * citations: An array of structured citation objects, matching the format expected by your React frontend (e.g., \[{ id, text, document, pages, highlighted, confidence, type, section }\]).

#### **3.3. GET /api/pdfs/highlighted/\<document\_id\>/\<page\_number\>**

* **Description:** Dynamically generates and serves a highlighted version of a specific page within a PDF based on a citation.  
* **Input:** URL parameters:  
  * document\_id: The ID of the original PDF document.  
  * page\_number: The specific page number to highlight (e.g., 5 or 5-7).  
  * cited\_text: (Query parameter) The exact text to highlight on the page.  
* **Process:**  
  1. **Retrieve Original PDF:** Load the original PDF file from storage using document\_id.  
  2. **Open with PyMuPDF:** Use fitz.open(pdf\_path).  
  3. **Identify Page(s):** Determine the specific page(s) to process based on page\_number.  
  4. **Search and Highlight:**  
     * Access the target page object (doc\[page\_num \- 1\] for 0-indexed).  
     * Use page.search\_for(cited\_text.strip()) to find all instances of the cited\_text on that page.  
     * For each found instance (a rectangle rect), add a highlight annotation: page.add\_highlight\_annot(rect).  
     * **Crucial:** You might need to implement fuzzy string matching or more advanced text search if cited\_text from Anthropic doesn't exactly match the PDF's extracted text (e.g., due to OCR errors or formatting differences).  
  5. **Save Temporary Highlighted PDF:** Save this *single-page* or *multi-page* temporary PDF with highlights to a temporary location.  
  6. **Serve File:** Return the temporary PDF file as a response with the appropriate Content-Type: application/pdf header.  
  7. **Cleanup:** Implement a mechanism to periodically clean up temporary highlighted PDF files.  
* **Output:** application/pdf (the highlighted PDF content).

### **4\. Perfect Integration with the Provided React Frontend**

The React frontend is designed to consume these API responses and render the UI accordingly.

* **handleQuestionSubmit:**  
  * Instead of calling the Gemini API directly from the frontend, it will call your new backend endpoint: POST /api/chat.  
  * It will send currentQuestion and selectedDocument.id (or an array of document\_ids if multiple documents are considered for a query).  
  * The frontend will then process the assistant\_response and citations array returned by your backend, ensuring the CitationBadge component correctly renders the citation information.  
* **CitationBadge Component:**  
  * When a user clicks a CitationBadge, its handleCitationClick function will trigger.  
  * This function will then set the selectedDocument and contentViewMode to 'content'.  
  * Crucially, it will update the simulatedPdfView state with the documentName, page, and quote from the clicked citation.  
  * In a *real* implementation, this handleCitationClick would also trigger loading the highlighted\_pdf\_url from your backend (GET /api/pdfs/highlighted/...) into a proper PDF viewer component (e.g., react-pdf if it can load external URLs, or a custom iframe setup).  
* **Document Upload:**  
  * The handleFileUpload function will send the actual File object to your POST /api/documents/upload endpoint.  
  * Upon successful response (containing document\_id), you would update your local documents state to include this new document, potentially with a placeholder file URL that points to your backend's serving endpoint for the original PDF.  
* **Document Summarization & Note Expansion:**  
  * The summarizeDocument and expandResearchNote functions currently call the Gemini API directly. If you want to centralize all LLM calls through Anthropic, you would modify these functions to call new backend endpoints (e.g., POST /api/summarize and POST /api/expand\_note) that in turn call the Anthropic API. This would allow you to use Anthropic's models for all text generation.

### **5\. Backend Setup Instructions (Python Example)**

For a Python FastAPI backend:

1. **Project Setup:**  
   mkdir research-assistant-backend  
   cd research-assistant-backend  
   python \-m venv venv  
   source venv/bin/activate \# On Windows: .\\venv\\Scripts\\activate  
   pip install fastapi uvicorn python-multipart anthropic pymupdf python-dotenv

2. **main.py (Basic Structure):**  
   from fastapi import FastAPI, UploadFile, File, HTTPException  
   from fastapi.responses import FileResponse, JSONResponse  
   from anthropic import Anthropic  
   import fitz \# PyMuPDF  
   import os  
   import base64  
   import uuid  
   import shutil  
   from dotenv import load\_dotenv

   load\_dotenv() \# Load environment variables from .env file

   app \= FastAPI()

   \# \--- Configuration \---  
   ANTHROPIC\_API\_KEY \= os.getenv("ANTHROPIC\_API\_KEY")  
   if not ANTHROPIC\_API\_KEY:  
       raise ValueError("ANTHROPIC\_API\_KEY environment variable not set.")  
   client \= Anthropic(api\_key=ANTHROPIC\_API\_KEY)

   PDF\_STORAGE\_DIR \= "uploaded\_pdfs"  
   HIGHLIGHTED\_PDF\_DIR \= "highlighted\_pdfs"  
   os.makedirs(PDF\_STORAGE\_DIR, exist\_ok=True)  
   os.makedirs(HIGHLIGHTED\_PDF\_DIR, exist\_ok=True)

   \# \--- Helper to clean up temporary files (optional, but good practice) \---  
   @app.on\_event("shutdown")  
   def shutdown\_event():  
       shutil.rmtree(HIGHLIGHTED\_PDF\_DIR, ignore\_errors=True)  
       \# Optionally, remove uploaded\_pdfs if they are temporary

   \# \--- API Endpoints \---

   @app.post("/api/documents/upload")  
   async def upload\_document(file: UploadFile \= File(...)):  
       try:  
           document\_id \= str(uuid.uuid4())  
           original\_file\_path \= os.path.join(PDF\_STORAGE\_DIR, f"{document\_id}\_{file.filename}")

           with open(original\_file\_path, "wb") as buffer:  
               shutil.copyfileobj(file.file, buffer)

           \# For Anthropic API, you'd typically read and base64 encode here  
           \# For this example, we just store the path.  
           \# In a real scenario, you might send this to Anthropic for initial processing  
           \# and store any initial metadata/citations returned.

           return JSONResponse(content={  
               "document\_id": document\_id,  
               "filename": file.filename,  
               "original\_pdf\_path": original\_file\_path, \# For internal use by backend  
               "message": "Document uploaded successfully. Ready for processing."  
           })  
       except Exception as e:  
           raise HTTPException(status\_code=500, detail=f"File upload failed: {e}")

   @app.post("/api/chat")  
   async def chat\_with\_claude(request\_data: dict):  
       question \= request\_data.get("question")  
       document\_ids \= request\_data.get("document\_ids", \[\])  
       \# chat\_history \= request\_data.get("chat\_history", \[\]) \# If you want to pass full history

       if not question:  
           raise HTTPException(status\_code=400, detail="Question is required.")

       messages \= \[\]  
       \# Add documents as content blocks for Anthropic  
       for doc\_id in document\_ids:  
           \# In a real app, retrieve full document content from storage using doc\_id  
           \# For this example, we'll use a placeholder or assume content is available.  
           \# You'd need to map doc\_id back to its original\_pdf\_path and load it.  
           \# Example:  
           \# doc\_info \= get\_doc\_info\_from\_db(doc\_id) \# Assume this function exists  
           \# if doc\_info and doc\_info\['original\_pdf\_path'\]:  
           \#     with open(doc\_info\['original\_pdf\_path'\], "rb") as f:  
           \#         pdf\_data\_b64 \= base64.b64encode(f.read()).decode('utf-8')  
           \#     messages.append({  
           \#         "type": "document",  
           \#         "source": {"type": "base64", "media\_type": "application/pdf", "data": pdf\_data\_b64},  
           \#         "title": doc\_info.get('filename', 'Untitled Document'),  
           \#         "citations": {"enabled": True}  
           \#     })  
           \# else:  
           \#     \# Fallback for sample documents without actual files or if content is text  
           \#     \# You'd need to fetch the actual text content of the document  
           \#     messages.append({  
           \#         "type": "document",  
           \#         "source": {"type": "text", "media\_type": "text/plain", "data": "Placeholder content for document " \+ doc\_id},  
           \#         "title": "Document " \+ doc\_id,  
           \#         "citations": {"enabled": True}  
           \#     })  
           pass \# Placeholder for actual document loading

       messages.append({"role": "user", "content": question})

       try:  
           \# Replace with your actual Anthropic call structure based on your needs  
           \# This is a simplified example. You'd include the actual document content here.  
           response \= client.messages.create(  
               model="claude-3-5-sonnet-latest", \# Or claude-3-5-haiku-latest  
               max\_tokens=1024,  
               messages=\[  
                   {"role": "user", "content": \[  
                       \# This is where your actual document content would go,  
                       \# formatted as per Anthropic's API for citations.  
                       \# For now, we'll just send the question.  
                       {"type": "text", "text": question}  
                   \]}  
               \]  
           )

           assistant\_response\_text \= ""  
           citations\_data \= \[\]  
           for content\_block in response.content:  
               if content\_block.type \== "text":  
                   assistant\_response\_text \+= content\_block.text  
                   if hasattr(content\_block, 'citations') and content\_block.citations:  
                       for citation in content\_block.citations:  
                           \# Map Anthropic citation format to your frontend's format  
                           if citation.type \== "page\_location":  
                               citations\_data.append({  
                                   "id": str(uuid.uuid4()), \# Unique ID for frontend  
                                   "text": citation.cited\_text,  
                                   "document": citation.document\_title,  
                                   "pages": f"{citation.start\_page\_number}-{citation.end\_page\_number}",  
                                   "highlighted": True,  
                                   "confidence": 0.95, \# Placeholder  
                                   "type": "evidence",  
                                   "section": "Cited Section" \# Placeholder  
                               })  
                           \# Handle other citation types (char\_location, content\_block\_location) as needed

           return JSONResponse(content={  
               "assistant\_response": assistant\_response\_text,  
               "citations": citations\_data  
           })

       except Exception as e:  
           raise HTTPException(status\_code=500, detail=f"Anthropic API call failed: {e}")

   @app.get("/api/pdfs/highlighted/{document\_id}/{page\_range}")  
   async def get\_highlighted\_pdf(document\_id: str, page\_range: str, cited\_text: str):  
       \# In a real app, retrieve original\_pdf\_path from your database using document\_id  
       \# For this example, we'll use a dummy path (you'd need to upload a real PDF to test)  
       original\_pdf\_path \= os.path.join(PDF\_STORAGE\_DIR, f"{document\_id}\_sample.pdf") \# Adjust based on your storage

       if not os.path.exists(original\_pdf\_path):  
           raise HTTPException(status\_code=404, detail="Original PDF not found.")

       try:  
           doc \= fitz.open(original\_pdf\_path)  
           output\_pdf\_path \= os.path.join(HIGHLIGHTED\_PDF\_DIR, f"highlighted\_{document\_id}\_{page\_range}.pdf")

           start\_page\_num, end\_page\_num \= map(int, page\_range.split('-')) if '-' in page\_range else (int(page\_range), int(page\_range))

           for p\_num in range(start\_page\_num \- 1, end\_page\_num): \# PyMuPDF is 0-indexed  
               if 0 \<= p\_num \< doc.page\_count:  
                   page \= doc\[p\_num\]  
                   \# Search for the text. Consider fuzzy matching for robustness.  
                   text\_instances \= page.search\_for(cited\_text.strip())  
                   for inst in text\_instances:  
                       highlight \= page.add\_highlight\_annot(inst)  
                       highlight.set\_colors({"stroke":(1, 1, 0)}) \# Yellow highlight  
                       highlight.update()

           doc.save(output\_pdf\_path)  
           doc.close()

           return FileResponse(output\_pdf\_path, media\_type="application/pdf")

       except Exception as e:  
           raise HTTPException(status\_code=500, detail=f"PDF highlighting failed: {e}")

   \# You would also add endpoints for summarize and expand\_note if you want Anthropic to power those.  
   \# @app.post("/api/summarize")  
   \# @app.post("/api/expand\_note")

3. .env file:  
   Create a .env file in the same directory as main.py:  
   ANTHROPIC\_API\_KEY="YOUR\_ANTHROPIC\_API\_KEY\_HERE"

   **Remember to replace "YOUR\_ANTHROPIC\_API\_KEY\_HERE" with your actual Anthropic API key.**  
4. **Run the Backend:**  
   uvicorn main:app \--reload \--port 8000

   This will start the backend server on http://127.0.0.1:8000.

This documentation provides a comprehensive guide for implementing the backend to support the advanced citation features in your Research Assistant Pro application. This backend will be the bridge that allows your powerful React frontend to fully utilize the Anthropic Citations API for a truly integrated research experience.