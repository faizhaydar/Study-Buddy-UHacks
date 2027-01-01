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

console.log("Supabase connected!")


// ==========================================
//  GET HTML ELEMENTS 
// ==========================================


const authSection = document.getElementById("authSection");
const dashboard = document.getElementById("dashboard");

const welcome = document.getElementById("welcome");

const signupBtn = document.getElementById("signupBtn");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

const deadlineInput = document.getElementById("deadlineInput");
const urgencyInput = document.getElementById("urgencyInput");

let currentUser = null;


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

    const { data, error } =
        await supabaseClient.auth.signInWithPassword({
            email: email, // Nanti coba tambahin google OAuth
            password: password
        });

    if (error) {
        alert(error.message);
    } else {
        alert("Login successful!");

        currentUser = data.user;

        showDashboard();
        loadTasks();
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

        // Load tasks after the authentication callback
        setTimeout(() => {
            loadTasks();
            loadTimeTable();
        }, 0);

    } else {

        dashboard.hidden = true;
        authSection.hidden = false;

        taskList.innerHTML = "";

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
        .order("id", { ascending: false });

    if (error) {
        alert(error.message);
        return;
    }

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
        select.addEventListener("blur", saveUrgency);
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

    if (!subject || !day || !startTime || !endTime) {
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
            user_id: currentUser.id
        });

    if (error) {
        alert(error.message);
    } else {
        alert("Class added successfully!");

        subjectInput.value = "";
        dayInput.value = "";
        startTimeInput.value = "";
        endTimeInput.value = "";

        loadTimeTable();
    }
});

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

    timetableList.innerHTML = "";

    const dayOrder = [
        "Monday", "Tuesday", "Wednesday",
        "Thursday", "Friday", "Saturday", "Sunday"
    ];

    data.sort((a, b) => {

        const dayDifference =
            dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);

        if (dayDifference !== 0) {
            return dayDifference;
        }

        return a.start_time.localeCompare(b.start_time);
    });

    data.forEach(classItem => {

        const classDiv = document.createElement("div");

        const subject = document.createElement("h4");
        subject.textContent = classItem.subject;

        const day = document.createElement("p");
        day.textContent = "Day: " + classItem.day;

        const time = document.createElement("p");
        time.textContent =
            "Time: " + classItem.start_time + " - " + classItem.end_time;

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {
            deleteClass(classItem.id);
        });

        classDiv.appendChild(subject);
        classDiv.appendChild(day);
        classDiv.appendChild(time);
        classDiv.appendChild(deleteBtn);

        timetableList.appendChild(classDiv);
    });
}
//========================================================
// DELETE CLASS
//========================================================

async function deleteClass(classId) {

    const { error } = await supabaseClient
        .from("time_table")
        .delete()
        .eq("id", classId);

    if (error) {
        alert(error.message);
    } else {
        loadTimeTable();
    }
}