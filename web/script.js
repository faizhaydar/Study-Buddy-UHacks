// *****************************************************************************
//  GENERAL
// *****************************************************************************


// ==========================================
//  CONNECTION TO SUPABASE (DO NOT CHANGE THIS PART)
// ==========================================

const supabaseUrl = "https://iqhaujafwxrqqceqmcmg.supabase.co" 
const supabaseKey = "sb_publishable_E2UvvFuMOEhtLPJ9QcgnFg_cErkVtJD"

const supabaseClient = window.supabase.createClient(
    supabaseUrl,
    supabaseKey
)

// ==========================================
//  CONNECTION TO ARDUINO 
// ==========================================

let serialPort = null;
let serialWriter = null;


async function connectDevice() {

    // Check browser support
    if (!("serial" in navigator)) {
        alert("Please use a browser that supports Web Serial API, such as Chrome.");
        return;
    }

    try {

        // Ask user to select ESP32
        serialPort = await navigator.serial.requestPort();

        // Open USB connection
        await serialPort.open({
            baudRate: 115200
        });

        // Prepare communication
        serialWriter = serialPort.writable.getWriter();

        deviceStatus.textContent = "ESP32 connected!";
        connectDeviceBtn.disabled = true;

        alert("ESP32 connected successfully!");
        updateDeviceStatus(true);

        // Send the latest data immediately
        await syncDeviceData();

    } catch (error) {

        console.error("Connection failed:", error);

        deviceStatus.textContent = "Connection failed";

    }
}

const connectDeviceBtn = document.getElementById("connectDeviceBtn"); // declare connectDeviceBtn here to avoid "undefined" error
connectDeviceBtn.addEventListener("click", connectDevice);

console.log("Supabase connected!")

// ==========================================
//  GET HTML ELEMENTS 
// ==========================================

// authentication elements
const authSection = document.getElementById("authSection");
const dashboard = document.getElementById("dashboard");
const welcome = document.getElementById("welcome");
const signupBtn = document.getElementById("signupBtn");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");

// overview elements
const pendingTaskCount = document.getElementById("pendingTaskCount");
const completedTaskCount = document.getElementById("completedTaskCount");
const totalClassCount = document.getElementById("totalClassCount");

// task elements
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const deadlineInput = document.getElementById("deadlineInput");
const urgencyInput = document.getElementById("urgencyInput");

// timetable elements
const subjectInput = document.getElementById("subjectInput");
const dayInput = document.getElementById("dayInput");
const startTimeInput = document.getElementById("startTimeInput");
const endTimeInput = document.getElementById("endTimeInput");
const addClassBtn = document.getElementById("addClassBtn");
const timetableList = document.getElementById("timetableList");
const placeInput = document.getElementById("placeInput");
let currentUser = null;

//table elements
const classTableBody = document.getElementById("classTableBody");
const editClassForm = document.getElementById("editClassForm");
const editSubjectInput = document.getElementById("editSubjectInput");
const editDayInput = document.getElementById("editDayInput");
const editStartTimeInput = document.getElementById("editStartTimeInput");
const editEndTimeInput = document.getElementById("editEndTimeInput");
const editPlaceInput =  document.getElementById("editPlaceInput");
const saveClassBtn = document.getElementById("saveClassBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

//arduino elements
const disconnectDeviceBtn =document.getElementById("disconnectDeviceBtn");
const deviceStatus = document.getElementById("deviceStatus");
let editingClassId = null;


// *********************************************************
//  AUTHENTICATION FUNCTIONS
// *********************************************************

// ==========================================
//  SIGN UP
// ==========================================

signupBtn.addEventListener("click", async () => {
    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;
    //Nanti coba tambahin google OAuth

    if (name === "" || email === "" || password === "") {
        alert("Please fill in all fields!");
        return;
    }
    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
            data: {
                display_name: name
                // Can add more user metadata here if needed
                // For example: age, address, etc.
            }
        }
    });
    

    if (error) {
        alert(error.message);
    } else {
        alert("Registration successful! Check your email if confirmation is required.");
    }

});

// ==========================================
//  LOGIN
// ==========================================


loginBtn.addEventListener("click", async () => {

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    const { error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        alert(error.message);
    }
    

});


function showDashboard() {
    const displayName = currentUser.user_metadata.display_name;
    authSection.hidden = true;
    dashboard.hidden = false;

    welcome.textContent =
        "Welcome, " + displayName;

}

//==========================================================
//LOGOUT FUNCTION 
//===========================================================
logoutBtn.addEventListener("click", async () => {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
    } else {
        currentUser = null;

        dashboard.hidden = true;
        authSection.hidden = false;

        taskList.innerHTML = "";
        alert("You have logged out!");
    }

});
//==============================================================
// SAVE CURRENT PAGE (DO NOT CHANGE THIS PART)
//==============================================================
supabaseClient.auth.onAuthStateChange((event, session) => {

    currentUser = session?.user ?? null;

    if (currentUser) {

        showDashboard();

        setTimeout(() => {
            loadTasks();
            loadTimeTable();
            loadClassTable();
        }, 0);

    } else {

        dashboard.hidden = true;
        authSection.hidden = false;

        taskList.innerHTML = "";
        timetableList.innerHTML = "";
        classTableBody.innerHTML = "";

        editClassForm.hidden = true;
        editingClassId = null;

    }

});




// *********************************************************
// TASK MANAGEMENT FUNCTIONS
// *********************************************************


//========================================================
// ADD TASK
//========================================================

addTaskBtn.addEventListener("click", async () => {

    const title = taskInput.value.trim();
    const deadline = deadlineInput.value;
    const urgency = urgencyInput.value;

    if (title === "") {
        alert("Please enter a task!");
        return;
    }

    if (deadline === "") {
        alert("Please select a deadline!");
        return;
    }

    const { error } = await supabaseClient
        .from("tasks")
        .insert({
            title: title,
            completed: false,
            user_id: currentUser.id,
            deadline: new Date(deadline).toISOString(),
            urgency: urgency
        });

    if (error) {
        alert(error.message);
    } else {

        taskInput.value = "";
        deadlineInput.value = "";
        urgencyInput.value = "Medium";

        loadTasks();
    }

});


// ==================================================
// LOAD TASK
// ==================================================
async function loadTasks() {

    const { data, error } = await supabaseClient
        .from("tasks")
        .select("*")
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false });

    if (error) {
        alert(error.message);
        return;
    }

    const pending = data.filter(task => !task.completed).length;
    const completed = data.filter(task => task.completed).length;

    pendingTaskCount.textContent = pending;
    completedTaskCount.textContent = completed;

    taskList.innerHTML = "";

    data.forEach(task => {

        const li = document.createElement("li");

        // create checkbox
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        // Create task title
        const title = document.createElement("span");

        title.textContent = " " + task.title + " ";
        title.style.cursor = "pointer";


        // Display task creation time
        const createdAt = document.createElement("p");

        createdAt.textContent =
        "Created: " +
        new Date(task.created_at).toLocaleString();

        // Display deadline
        const deadline = document.createElement("p");

        deadline.textContent =
            "Deadline: " +
            new Date(task.deadline).toLocaleString();

        // Display urgency
        const urgency = document.createElement("p");

        urgency.textContent =
            "Urgency: " + task.urgency;

        //click deadline to edit FUNCTION
        deadline.addEventListener("click", () => {

            const input = document.createElement("input");
            input.type = "datetime-local";

            // Convert database timestamp into local datetime format
            const date = new Date(task.deadline);
            const localDate = new Date(
                date.getTime() - date.getTimezoneOffset() * 60000
            ).toISOString().slice(0, 16);
            input.value = localDate;

            li.replaceChild(input, deadline);

            input.focus();
        
        async function saveDeadline() {
            const newDeadline = input.value;
            if (newDeadline === "") {
                alert("Please select a deadline!");
                loadTasks();
                return;
                }
            const { error } = await supabaseClient
                .from("tasks")
                .update({
                    deadline: new Date(newDeadline).toISOString()
            })
            .eq("id", task.id);

            if (error) {
                    alert(error.message);
                }

            loadTasks();
        }
        input.addEventListener("change", saveDeadline);
        input.addEventListener("blur", saveDeadline);

    });


        //click urgency to edit FUNCTION
        
        urgency.addEventListener("click", () => {

            const select = document.createElement("select");
            const urgencyOptions = ["Low", "Medium", "High"];

            urgencyOptions.forEach(option => {
                const opt = document.createElement("option");
                opt.value = option;
                opt.textContent = option;
                select.appendChild(opt);
            });

        select.value = task.urgency;

        li.replaceChild(select, urgency);
        select.focus();

        async function saveUrgency() {

            const newUrgency = select.value;
            const { error } = await supabaseClient
                .from("tasks")
                .update({
                    urgency: newUrgency
                })
                .eq("id", task.id);

            if (error) {
                alert(error.message);
            }
            loadTasks();
        }

        select.addEventListener("change", saveUrgency);
    });


        // Click title to edit
        title.addEventListener("click", () => {

            const input = document.createElement("input");

            input.type = "text";
            input.value = task.title;

            let isSaving = false;

            // Replace title with input
            li.replaceChild(input, title);

            input.focus();

            // save function
            async function saveTitle() {

                if (isSaving) return;

                const newTitle = input.value.trim();

                if (newTitle === "") {
                    alert("Task title cannot be empty!");
                    input.focus();
                    return;
                }

                isSaving = true;

                const { error } = await supabaseClient
                    .from("tasks")
                    .update({
                        title: newTitle
                    })
                    .eq("id", task.id);

                if (error) {
                    alert(error.message);
                }

                loadTasks();

            }

            // press enter to save
            input.addEventListener("keydown", (event) => {

                if (event.key === "Enter") {
                    event.preventDefault();
                    saveTitle();
                }

                // press escape to cancel
                if (event.key === "Escape") {
                    isSaving = true;
                    loadTasks();
                }

            });

            // click outside to save
            input.addEventListener("blur", saveTitle);

        });

        //CHECKBOX EVENT
        checkbox.addEventListener("change", () => {
            updateTask(task.id, checkbox.checked);
        });

        //CREATE DELETE BUTTON
        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {
            deleteTask(task.id);
        });

        //ADD ELEMENTS TO LIST
        li.appendChild(checkbox);
        li.appendChild(title);
        li.appendChild(createdAt);
        li.appendChild(deadline);
        li.appendChild(urgency);
        li.appendChild(deleteBtn);

        taskList.appendChild(li);

    });

}

//=========================================================
// UPDATE TASK
//=========================================================
async function updateTask(taskId, completed) {

    const { error } = await supabaseClient
        .from("tasks")
        .update({
            completed: completed
        })
        .eq("id", taskId);

    if (error) {
        alert(error.message);
    } else {
        loadTasks();
    }

}


//============================================================
// DELETE TASK
//==============================================================
async function deleteTask(taskId) {

    const { error } = await supabaseClient
        .from("tasks")
        .delete()
        .eq("id", taskId); //delete a row in supabase in accordance with task id

    if (error) {
        alert(error.message);
    } else {
        loadTasks();
    }

}


//*************************************************************
// TIME TABLE MANAGEMENT FUNCTIONS
//*************************************************************

//========================================================
// ADD CLASS
//========================================================
addClassBtn.addEventListener("click", async () => {

    const subject = subjectInput.value.trim();
    const day = dayInput.value;
    const startTime = startTimeInput.value;
    const endTime = endTimeInput.value;
    const place = placeInput.value.trim();

    if (!subject || !day || !startTime || !endTime || !place) {
        alert("Please fill in all fields!");
        return;
    }

    if (endTime <= startTime) {
        alert("End time must be later than start time!");
        return;
    }

    const { error } = await supabaseClient
        .from("time_table")
        .insert({
            subject: subject,
            day: day,
            start_time: startTime,
            end_time: endTime,
            user_id: currentUser.id,
            place: place
        });

    if (error) {
        alert(error.message);
    } else {
        alert("Class added successfully!");

        subjectInput.value = "";
        dayInput.value = "";
        startTimeInput.value = "";
        endTimeInput.value = "";
        placeInput.value = "";

        loadTimeTable();
        loadClassTable();
    }
});

//========================================================
// DELETE CLASS
//========================================================

async function deleteClass(classId) {

    const confirmation = confirm(
        "Are you sure you want to delete this class?"
    );

    if (!confirmation) return;

    const { error } = await supabaseClient
        .from("time_table")
        .delete()
        .eq("id", classId)
        .eq("user_id", currentUser.id);

    if (error) {

        alert(error.message);

    } else {

        loadTimeTable();
        loadClassTable();

    }

}


//========================================================
// LOAD TIME TABLE
//========================================================


async function loadTimeTable() {

    const { data, error } = await supabaseClient
        .from("time_table")
        .select("*")
        .eq("user_id", currentUser.id);

    if (error) {
        alert(error.message);
        return;
    }

    totalClassCount.textContent = data.length;
    timetableList.innerHTML = "";

    //Define  calendar days
    const days = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday"
    ];

    // Define calendar time range
    const startHour = 8;
    const startMinute = 30;

    const endHour = 18;
    const endMinute = 0;

    const slotMinutes = 30;

    const startOfDay = startHour * 60 + startMinute;
    const endOfDay = endHour * 60 + endMinute;

    const totalSlots = (endOfDay - startOfDay) / slotMinutes;

    // Create day headings
    const emptyCorner = document.createElement("div");
    timetableList.appendChild(emptyCorner);

    days.forEach((day, index) => {

        const heading = document.createElement("div");

        heading.className = "day-heading";
        heading.style.gridColumn = index + 2;
        heading.style.gridRow = 1;
        heading.textContent = day.slice(0, 3);

        timetableList.appendChild(heading);
    });

    // Create time labels and grid cells
    for (let i = 0; i < totalSlots; i++) {

        const currentMinutes = startOfDay + i * slotMinutes;

        const hours = Math.floor(currentMinutes / 60);
        const minutes = currentMinutes % 60;

        const timeLabel = document.createElement("div");

        timeLabel.className = "time-label";
        timeLabel.style.gridColumn = 1;
        timeLabel.style.gridRow = i + 2;

        timeLabel.textContent =
            String(hours).padStart(2, "0") + ":" +
            String(minutes).padStart(2, "0");

        timetableList.appendChild(timeLabel);

        // Create background cells for each weekday
        days.forEach((day, index) => {

            const cell = document.createElement("div");

            cell.className = "calendar-cell";
            cell.style.gridColumn = index + 2;
            cell.style.gridRow = i + 2;

            timetableList.appendChild(cell);
        });
    }

    //  Display classes
    data.forEach(classItem => {

        const dayIndex = days.indexOf(classItem.day);

        // Ignore weekends 
        if (dayIndex === -1) return;

        // Convert database time into minutes
        const [startH, startM] =
            classItem.start_time.split(":").map(Number);

        const [endH, endM] =
            classItem.end_time.split(":").map(Number);

        const classStart = startH * 60 + startM;
        const classEnd = endH * 60 + endM;

        // Calculate calendar position
        const visibleStart = Math.max(classStart, startOfDay);
        const visibleEnd = Math.min(classEnd, endOfDay);

        if (visibleEnd <= visibleStart) return;

        const startSlot =
            Math.floor((visibleStart - startOfDay) / slotMinutes);

        const endSlot =
            Math.ceil((visibleEnd - startOfDay) / slotMinutes);

        // Create class card
        const classDiv = document.createElement("div");

        classDiv.className = "class-card";

        classDiv.style.gridColumn = dayIndex + 2;
        classDiv.style.gridRow =
            `${startSlot + 2} / ${endSlot + 2}`;

        const subject = document.createElement("h4");
        subject.textContent = classItem.subject;

        const time = document.createElement("p");
        time.className = "class-time";

        time.textContent =
            classItem.start_time.slice(0, 5) +
            " - " +
            classItem.end_time.slice(0, 5);
        const place = document.createElement("p");
        place.textContent = classItem.place || "Location not specified";

        classDiv.appendChild(subject);
        classDiv.appendChild(time);
        classDiv.appendChild(place);
        timetableList.appendChild(classDiv);
    });

}


async function loadClassTable() {

    const { data, error } = await supabaseClient
        .from("time_table")
        .select("*")
        .eq("user_id", currentUser.id);

    if (error) {
        alert(error.message);
        return;
    }

    classTableBody.innerHTML = "";

    data.forEach(classItem => {

        const row = document.createElement("tr");

        const subject = document.createElement("td");
        subject.textContent = classItem.subject;

        const day = document.createElement("td");
        day.textContent = classItem.day;

        const startTime = document.createElement("td");
        startTime.textContent = classItem.start_time.slice(0, 5);

        const endTime = document.createElement("td");
        endTime.textContent = classItem.end_time.slice(0, 5);

        const place = document.createElement("td");
        place.textContent = classItem.place || "-";

        const actions = document.createElement("td");

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";

        editBtn.addEventListener("click", () => {
            openEditForm(classItem);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", () => {
            deleteClass(classItem.id);
        });

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        row.appendChild(subject);
        row.appendChild(day);
        row.appendChild(startTime);
        row.appendChild(endTime);
        row.appendChild(place);
        row.appendChild(actions);

        classTableBody.appendChild(row);
    });
}


function openEditForm(classItem) {

    editingClassId = classItem.id;
    editSubjectInput.value = classItem.subject;
    editDayInput.value = classItem.day;
    editStartTimeInput.value = classItem.start_time.slice(0, 5);
    editEndTimeInput.value = classItem.end_time.slice(0, 5);
    editPlaceInput.value = classItem.place || "";

    editClassForm.hidden = false;
}


cancelEditBtn.addEventListener("click", () => {

    editClassForm.hidden = true;
    editingClassId = null;

});

saveClassBtn.addEventListener("click", async () => {

    const subject = editSubjectInput.value.trim();
    const day = editDayInput.value;
    const startTime = editStartTimeInput.value;
    const endTime = editEndTimeInput.value;
    const place = editPlaceInput.value.trim();

    // Validate input
    if (!subject || !day || !startTime || !endTime || !place) {
        alert("Please fill in all fields!");
        return;
    }

    if (endTime <= startTime) {
        alert("End time must be later than start time!");
        return;
    }

    // Update database
    const { error } = await supabaseClient
        .from("time_table")
        .update({
            subject: subject,
            day: day,
            start_time: startTime,
            end_time: endTime,
            place: place
        })
        .eq("id", editingClassId)
        .eq("user_id", currentUser.id);

    if (error) {

        alert(error.message);

    } else {

        alert("Class updated successfully!");

        editClassForm.hidden = true;
        editingClassId = null;

        loadTimeTable();
        loadClassTable();

    }

});



//*********************************************************
// ARDUINO FUNCTIONS
//*********************************************************


//==========================================
//Send data to Arduino
//==========================================
async function sendToDevice(data) {

    // Check whether device is connected
    if (!serialWriter) {
        console.log("ESP32 is not connected!");
        return;
    }

    try {

        // Convert JavaScript object into JSON text
        const jsonData = JSON.stringify(data);

        // Add newline so Arduino knows where a message ends
        const message = jsonData + "\n";

        // Convert text into bytes
        const encoder = new TextEncoder();

        // Send bytes through USB
        await serialWriter.write(
            encoder.encode(message)
        );

        console.log("Data sent to ESP32:", jsonData);

    } catch (error) {

        console.error("Failed to send data:", error);

    }
}

//==========================================
//get data from supabase to arduino
//==========================================
async function syncDeviceData() {

    if (!currentUser || !serialWriter) {
        return;
    }

    // 1. Fetch tasks
    const { data: tasks, error: taskError } =
        await supabaseClient
            .from("tasks")
            .select("title, completed, deadline, urgency")
            .eq("user_id", currentUser.id)
            .order("created_at", { ascending: false });

    if (taskError) {
        console.error("Task error:", taskError);
        return;
    }


    // 2. Fetch timetable
    const { data: timetable, error: timetableError } =
        await supabaseClient
            .from("time_table")
            .select("subject, day, start_time, end_time, place")
            .eq("user_id", currentUser.id);

    if (timetableError) {
        console.error("Timetable error:", timetableError);
        return;
    }


    // 3. Combine data
    const deviceData = {

        tasks: tasks,

        timetable: timetable,

        currentTime: new Date().toISOString()

    };


    // 4. Send data to ESP32
    await sendToDevice(deviceData);

}

function updateDeviceStatus(connected) {

    if (connected) {
        // ESP32 is connected
        connectDeviceBtn.hidden = true;
        disconnectDeviceBtn.hidden = false;

        deviceStatus.textContent = "ESP32 Connected!";
    } 

    else {
        // ESP32 is disconnected
        connectDeviceBtn.hidden = false;
        disconnectDeviceBtn.hidden = true;

        deviceStatus.textContent = "Device not connected";
    }

}

async function disconnectDevice() {

    if (serialWriter) {
        serialWriter.releaseLock();
        serialWriter = null;
    }

    if (serialPort) {
        await serialPort.close();
        serialPort = null;
    }

    updateDeviceStatus(false);

}

disconnectDeviceBtn.addEventListener(
    "click",
    disconnectDevice
);


// ==========================================
// LOGIN AND SIGNUP TOGGLE
// ==========================================

const loginSection = document.getElementById("loginSection");
const signupSection = document.getElementById("signupSection");

const showSignupBtn = document.getElementById("showSignupBtn");
const showLoginBtn = document.getElementById("showLoginBtn");

// Show Sign Up
showSignupBtn.addEventListener("click", () => {
    loginSection.hidden = true;
    signupSection.hidden = false;
});

// Show Login
showLoginBtn.addEventListener("click", () => {
    signupSection.hidden = true;
    loginSection.hidden = false;
});
